import { GLOBAL_CONFIG } from "@sentio/runtime";
import { isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import { BalanceOutput, GroupedPoints, MorphoState, MorphoUserEvent, PointOutput, TokenConfig } from "./types.js";
import {
  AccrueInterestEvent,
  getMorphoContractOnContext,
  LiquidateEvent,
  MorphoContext,
  MorphoProcessor,
} from "./types/eth/morpho.js";
import { MorphoAccount, PositionState, PositionType } from "./schema/schema.js";
import { getProtocolState, getUserState } from "./state.js";

const config = configs[deploymentID];

GLOBAL_CONFIG.execution = {
  sequential: true,
  forceExactBlockTime: true,
};

MorphoProcessor.bind({
  address: config.vault,
  startBlock: config.startBlock,
  network: config.network,
})
  .onEventBorrow(handleUserEvent)
  .onEventSupply(handleUserEvent)
  .onEventWithdraw(handleUserEvent)
  .onEventRepay(handleUserEvent)
  .onEventSupplyCollateral(handleUserEvent)
  .onEventWithdrawCollateral(handleUserEvent)
  .onEventLiquidate(handleLiquidateEvent)
  .onEventAccrueInterest(handleAccrueInterestEvent)
  .onTimeInterval(
    (_, ctx) => updateAll(ctx, "TimeInterval"),
    4 * 60,
    4 * 60,
  );

// Event Handlers
async function handleUserEvent(event: MorphoUserEvent, ctx: MorphoContext) {
  if (event.args.id === config.marketId) {
    const accountAddress = event.args.onBehalf;
    const protocolState = await getProtocolState(ctx, event.name);
    await updateOne(
      ctx,
      protocolState,
      accountAddress,
      event.name,
    );
  }
}

async function handleLiquidateEvent(event: LiquidateEvent, ctx: MorphoContext) {
  if (event.args.id === config.marketId) {
    const accountAddress = event.args.borrower;
    const protocolState = await getProtocolState(ctx, event.name);
    await updateOne(
      ctx,
      protocolState,
      accountAddress,
      event.name,
    );
  }
}

async function handleAccrueInterestEvent(
  event: AccrueInterestEvent,
  ctx: MorphoContext,
) {
  if (event.args.id === config.marketId) {
    await updateAll(ctx, event.name);
  }
}


async function updateAll(ctx: MorphoContext, triggerEvent: string) {
  const poolState = await getProtocolState(ctx, triggerEvent);
  const positions = await ctx.store.list(MorphoAccount);
  let newPositions: MorphoAccount[] = [];
  positions.map(async (position) => {
    const newposition = new MorphoAccount({
      id: position.id,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      collateralBalance: position.collateralBalance,
      supplyBalance: position.supplyBalance,
      loanBalance: position.loanBalance
    });
    newPositions.push(newposition);
    processMorphoPosition(ctx, position, newposition, triggerEvent);
  });
  await Promise.all([ctx.store.upsert(newPositions)]);
}


async function updateOne(
  ctx: MorphoContext,
  poolState: MorphoState,
  address: string,
  // positionType: PositionType,
  // deltaAmount: bigint,
  triggerEvent: string,
) {
  if (isProtocolAddress(address)) {
    return;
  }

  // get all 4 positions
  let position = await ctx.store.get(MorphoAccount, address);
  // if address not initialized, we initialize all 4 positions
  if (!position) {
    position = new MorphoAccount({
      id: address,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      collateralBalance: BigDecimal(0),
      supplyBalance: BigDecimal(0),
      loanBalance: BigDecimal(0),
    });
  }

  // TODO: write position latest logic
  const newPosition: MorphoAccount = await getUserState(ctx, poolState, address);

  // update points and positions
  processMorphoPosition(ctx, position, newPosition, triggerEvent);
  if (
    newPosition.collateralBalance.eq(0) &&
    newPosition.loanBalance.eq(0) &&
    newPosition.supplyBalance.eq(0)
  ) {
    await ctx.store.delete(MorphoAccount, newPosition.id as string);
  } else {
    await ctx.store.upsert(newPosition);
  }
}


function processMorphoPosition(
  ctx: MorphoContext,
  oldMorphoAccount: MorphoAccount,
  newMorphoAccount: MorphoAccount,
  triggerEvent: string,
) {
  Object.values(PositionType).map((positionType) => {
    const address = oldMorphoAccount.id as string;
    const oldBalance = positionTypeToBalance(oldMorphoAccount, positionType);
    const newBalance = positionTypeToBalance(newMorphoAccount, positionType);
    if (oldBalance.eq(0) && newBalance.eq(0)) {
      return;
    }
    const oldPosition = new PositionState({
      id: address + "_" + positionType,
      address: address,
      type: positionType,
      updatedAt: oldMorphoAccount.updatedAt,
      balance: oldBalance,
    });
    const newPosition = new PositionState({
      id: address + "_" + positionType,
      address: address,
      type: positionType,
      updatedAt: newMorphoAccount.updatedAt,
      balance: newBalance,
    });
    processPosition(ctx, oldPosition, newPosition, triggerEvent);
  });
}

function processPosition(
  ctx: MorphoContext,
  // poolState: FraxlendState,
  oldPosition: PositionState,
  newPosition: PositionState,
  triggerEvent: string,
) {
  const prevUpdatedAt = oldPosition.updatedAt;
  const newUpdatedAt = newPosition.updatedAt;
  const deltaSeconds = (newUpdatedAt - prevUpdatedAt) / 1000n;
  const hoursElapsed = deltaSeconds.asBigDecimal().div(3600);

  // const rate = positionTypeToTokenRate(oldPosition.type, poolState);
  const rate = BigDecimal(1);
  const oldTokenBalances = [oldPosition.balance.times(rate)];
  const newTokenBalances = [newPosition.balance.times(rate)];
  const pointMap = [positionTypeToTokenConfig(oldPosition.type).points];

  const points: PointOutput[] = oldTokenBalances.flatMap(
    (prevBalance, index) => {
      return pointMap[index].map((point) => {
        const {
          campaignId,
          pointId,
          startTimestamp,
          endTimestamp,
          baseRatePerHour,
          multiplier,
        } = point;

        const calcStartTimestamp =
          startTimestamp < prevUpdatedAt ? prevUpdatedAt : startTimestamp;
        const calcEndTimestamp =
          endTimestamp > newUpdatedAt ? newUpdatedAt : endTimestamp;
        const pointSeconds =
          calcEndTimestamp > calcStartTimestamp
            ? (calcEndTimestamp - calcStartTimestamp) / 1000n
            : 0n;
        const pointHours = pointSeconds.asBigDecimal().div(3600);

        const pointsEarned = prevBalance
          .times(pointHours)
          .times(baseRatePerHour)
          .times(multiplier);

        const pointSpeed = newTokenBalances[index]
          .times(baseRatePerHour)
          .times(multiplier)
          .div(3600); // convert 1 hour point to 1 second point

        return {
          campaignId,
          pointId,
          pointSeconds,
          pointsEarned,
          pointSpeed,
          calcStartTimestamp,
          calcEndTimestamp,
        };
      });
    },
  );

  const newBalanceUSD = newPosition.balance.times(
    // positionTypeToTokenRate(oldPosition.type, poolState),
    1,
  );
  const balanceBreakdown: BalanceOutput[] = [];

  ctx.eventLogger.emit("account_snapshot", {
    id: oldPosition.id as string,
    account: oldPosition.address,
    sub_protocol_id: oldPosition.type,
    triggerEvent,
    points: JSON.stringify(groupAndSumPoints(points)),
    pointsBreakDown: JSON.stringify(points),
    prevBalance: oldPosition.balance,
    newBalance: newPosition.balance,
    prevUpdatedAt,
    newUpdatedAt,
    // balanceHours,
    // rate,
    newBalanceUSD: newBalanceUSD,
    newBalanceBreakDown: JSON.stringify(balanceBreakdown),
  });
}


function positionTypeToBalance(
  morphoAccount: MorphoAccount,
  positionType: PositionType,
): BigDecimal {
  switch (positionType) {
    case PositionType.Collateral:
      return morphoAccount.collateralBalance;
    case PositionType.Supply:
      return morphoAccount.supplyBalance;
    case PositionType.Borrow:
      return morphoAccount.loanBalance;
    default:
      throw new Error(`Unknown position type: ${positionType}`);
  }
}


function positionTypeToTokenConfig(positionType: PositionType): TokenConfig {
  switch (positionType) {
    case PositionType.Collateral:
      return config.collateral;
    case PositionType.Supply:
      return config.loan;
    case PositionType.Borrow:
      return config.loan;
    default:
      throw new Error(`Unknown position type: ${positionType}`);
  }
}

function groupAndSumPoints(points: PointOutput[]): GroupedPoints[] {
  const groupedMap = new Map<string, GroupedPoints>();

  points.forEach((point) => {
    const key = `${point.pointId}`;

    if (groupedMap.has(key)) {
      const existing = groupedMap.get(key)!;
      existing.totalPointsEarned = existing.totalPointsEarned.plus(
        point.pointsEarned,
      );
      existing.totalPointSpeed = existing.totalPointSpeed.plus(
        point.pointSpeed,
      );
    } else {
      groupedMap.set(key, {
        pointId: point.pointId,
        totalPointsEarned: point.pointsEarned,
        totalPointSpeed: point.pointSpeed,
      });
    }
  });

  return Array.from(groupedMap.values());
}



function isProtocolAddress(address: string): boolean {
  return isNullAddress(address)
}