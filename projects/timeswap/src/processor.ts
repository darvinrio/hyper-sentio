import { ERC1155Processor, ERC20Processor } from "@sentio/sdk/eth/builtin";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { PositionState, PositionType } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import {
  BalanceOutput,
  GroupedPoints,
  PointOutput,
  TokenConfig,
} from "./types.js";
import { getUserState } from "./state.js";

const config = configs[deploymentID];

const timeswapToPoolFilter = ERC20Processor.filters.Transfer(
  null,
  config.optionPairAddress,
);
const timeswapFromPoolFilter = ERC20Processor.filters.Transfer(
  config.optionPairAddress,
  null,
);
const timeswapPoolFilters = [timeswapToPoolFilter, timeswapFromPoolFilter];

// we will initiate triggers based on who is transferring to and from the Option Pool
ERC20Processor.bind({
  network: config.network,
  address: config.token0.token.address,
  startBlock: config.startBlock,
})
  .onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    // const protocolState = await getProtocolState(ctx, "Transfer");
    const protocolState: any = [];
    await Promise.all([
      updateOne(ctx, from, event.name),
      updateOne(ctx, to, event.name),
    ]);
  }, timeswapPoolFilters)
  .onTimeInterval(
    async (_, ctx) => {
      await updateAll(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

ERC20Processor.bind({
  network: config.network,
  address: config.token1.token.address,
  startBlock: config.startBlock,
}).onEventTransfer(async (event, ctx) => {
  const { from, to, value } = event.args;

  // TODO: get protocol state logic
  const protocolState: any = [];
  await Promise.all([
    updateOne(ctx, from, event.name),
    updateOne(ctx, to, event.name),
  ]);
}, timeswapPoolFilters);

async function updateAll(ctx: EthContext, triggerEvent: string) {
  // const poolState = await getProtocolState(ctx, triggerEvent);
  const positions = await ctx.store.list(PositionState);
  let newPositions: PositionState[] = [];
  positions.map(async (position) => {
    const newposition = new PositionState({
      id: position.id,
      address: position.address,
      type: position.type,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: position.balance,
    });
    newPositions.push(newposition);
    processPosition(ctx, position, newposition, triggerEvent);
  });
  await Promise.all([ctx.store.upsert(newPositions)]);
}

async function updateOne(
  ctx: EthContext,
  // poolState: FraxlendState,
  address: string,
  // positionType: PositionType,
  // deltaAmount: bigint,
  triggerEvent: string,
) {
  if (isProtocolAddress(address)) {
    return;
  }

  // get all 4 positions
  let positions = await ctx.store.list(PositionState, [
    { field: "address", op: "=", value: address },
  ]);
  // if address not initialized, we initialize all 4 positions
  if (positions.length === 0) {
    positions = Object.values(PositionType).map(
      (positionType) =>
        new PositionState({
          id: address + "_" + positionType,
          address: address,
          type: positionType,
          updatedAt: BigInt(ctx.timestamp.getTime()),
          balance: BigDecimal(0),
        }),
    );
  }

  // TODO: write position latest logic
  const newPositions: PositionState[] = await getUserState(ctx, address);

  // update points and positions
  const positionUpdatePromises: Promise<void>[] = [];
  positions.map((position, i) => {
    const newPosition = newPositions[i];
    processPosition(ctx, position, newPosition, triggerEvent);
    if (newPosition.balance.eq(0)) {
      // positionUpdatePromises.push(
      //   ctx.store.delete(PositionState, newPosition.id as string),
      // );
    } else {
      positionUpdatePromises.push(ctx.store.upsert(newPosition));
    }
  });
  await Promise.all(positionUpdatePromises);
}

function processPosition(
  ctx: EthContext,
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

function positionTypeToTokenConfig(positionType: PositionType): TokenConfig {
  switch (positionType) {
    case PositionType.Collateral:
      return config.token0;
    case PositionType.Supply:
      return config.token1;
    case PositionType.Borrow:
      return config.token1;
    case PositionType.Liquidity:
      return config.token1;
    default:
      throw new Error(`Unknown position type: ${positionType}`);
  }
}

function isProtocolAddress(address: string): boolean {
  return (
    isNullAddress(address) ||
    [
      config.erc1155LPTokenAddress,
      config.erc1155LiquidityTokenAddress,
      config.erc1155TokenAddress,
      config.optionPairAddress,
      config.poolPairAddress,
    ].includes(address)
  );
}
