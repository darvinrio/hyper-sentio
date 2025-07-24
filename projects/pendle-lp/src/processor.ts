import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { PositionState, PositionType } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { GroupedPoints, PointOutput, PoolState } from "./types.js";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { EquilibriaBaseRewardPoolV2Processor } from "./types/eth/equilibriabaserewardpoolv2.js";
import { getProtocolState } from "./state.js";
import { PendleMarketV3Processor } from "./types/eth/pendlemarketv3.js";

const config = configs[deploymentID];

PendleMarketV3Processor.bind({
  network: config.network,
  address: config.LP,
  startBlock: config.startBlock,
})
  .onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    const poolState = await getProtocolState(ctx, "PoolTransfer");
    if (from === to) {
      await updateOne(
        ctx,
        poolState,
        PositionType.LP,
        from,
        0n,
        "PoolTransfer",
      );
      return;
    }
    await Promise.all([
      updateOne(ctx, poolState, PositionType.LP, from, -value, "PoolTransfer"),
      updateOne(ctx, poolState, PositionType.LP, to, value, "PoolTransfer"),
    ]);
  })
  .onEventSwap(async (event, ctx) => {
    await updateAll(ctx, event.name);
  })
  .onTimeInterval(
    async (_, ctx) => {
      await updateAll(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

if (config.penpie) {
  ERC20Processor.bind({
    network: config.network,
    address: config.penpie.receiptToken,
    startBlock: config.penpie.startBlock,
  }).onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    const poolState = await getProtocolState(ctx, "PenpieTransfer");
    if (from === to) {
      await updateOne(
        ctx,
        poolState,
        PositionType.PNP,
        from,
        0n,
        "PenpieTransfer",
      );
      return;
    }
    await Promise.all([
      updateOne(
        ctx,
        poolState,
        PositionType.PNP,
        from,
        -value,
        "PenpieTransfer",
      ),
      updateOne(ctx, poolState, PositionType.PNP, to, value, "PenpieTransfer"),
    ]);
  });
}

if (config.equilibria) {
  EquilibriaBaseRewardPoolV2Processor.bind({
    network: config.network,
    address: config.equilibria.rewardPool,
    startBlock: config.equilibria.startBlock,
  })
    .onEventStaked(async (event, ctx) => {
      const { _user, _amount } = event.args;
      const poolState = await getProtocolState(ctx, "EquilibriaTransfer");
      await updateOne(
        ctx,
        poolState,
        PositionType.EQB,
        _user,
        _amount,
        "EquilibriaTransfer",
      );
    })
    .onEventWithdrawn(async (event, ctx) => {
      const { _user, _amount } = event.args;
      const poolState = await getProtocolState(ctx, "EquilibriaTransfer");
      await updateOne(
        ctx,
        poolState,
        PositionType.EQB,
        _user,
        -_amount,
        "EquilibriaTransfer",
      );
    });
}

async function updateAll(ctx: EthContext, triggerEvent: string) {
  const poolState = await getProtocolState(ctx, triggerEvent);
  const positions = await ctx.store.list(PositionState);
  let newPositions: PositionState[] = [];
  positions.map(async (position) => {
    const newBalanceBreakdown = poolState.supplyBreakdown.map((tokenBalance) =>
      tokenBalance.native.times(position.balance).div(poolState.supply),
    );
    const newposition = new PositionState({
      id: position.id,
      address: position.address,
      type: position.type,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: position.balance,
      tokenBalances: newBalanceBreakdown,
    });
    newPositions.push(newposition);
    processPosition(ctx, poolState, position, newposition, triggerEvent);
  });
  await Promise.all([ctx.store.upsert(newPositions)]);
}

async function updateOne(
  ctx: EthContext,
  poolState: PoolState,
  positionType: PositionType,
  address: string,
  deltaAmount: bigint,
  triggerEvent: string,
) {
  if (isProtocolAddress(address)) {
    return;
  }
  const id = address + "_" + positionType;
  let position = await ctx.store.get(PositionState, id);
  if (!position) {
    position = new PositionState({
      id: id,
      address: address,
      type: positionType,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: BigDecimal(0),
      tokenBalances: poolState.supplyBreakdown.map((tokenBalance) =>
        BigDecimal(0),
      ),
    });
  }

  const balance = position.balance.plus(deltaAmount.scaleDown(config.decimals));
  const newBalanceBreakdown = poolState.supplyBreakdown.map((tokenBalance) =>
    tokenBalance.native.times(balance).div(poolState.supply),
  );

  const newPosition = new PositionState({
    id: id,
    address: address,
    type: positionType,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: balance,
    tokenBalances: newBalanceBreakdown,
  });
  processPosition(ctx, poolState, position, newPosition, triggerEvent);
  if (newPosition.balance.eq(0)) {
    await ctx.store.delete(PositionState, newPosition.id as string);
  } else {
    await ctx.store.upsert(newPosition);
  }
}

function processPosition(
  ctx: EthContext,
  poolState: PoolState,
  oldPosition: PositionState,
  newPosition: PositionState,
  triggerEvent: string,
) {
  const prevUpdatedAt = oldPosition.updatedAt;
  const newUpdatedAt = newPosition.updatedAt;
  const deltaSeconds = (newUpdatedAt - prevUpdatedAt) / 1000n;
  const hoursElapsed = deltaSeconds.asBigDecimal().div(3600);

  const oldTokenBalances = oldPosition.tokenBalances;
  const newTokenBalances = newPosition.tokenBalances;
  const pointMap = [config.points, []];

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

  let newBalanceUSD = BigDecimal(0);
  const balanceBreakdown = poolState.supplyBreakdown.map((tokenBalance) => {
    newBalanceUSD = newBalanceUSD.plus(
      tokenBalance.usd.times(newPosition.balance).div(poolState.supply),
    );
    return {
      token: tokenBalance.token,
      symbol: tokenBalance.symbol,
      native: tokenBalance.native
        .times(newPosition.balance)
        .div(poolState.supply),
      usd: tokenBalance.usd.times(newPosition.balance).div(poolState.supply),
    };
  });

  ctx.eventLogger.emit("account_snapshot", {
    id: oldPosition.id as string,
    account: oldPosition.address,
    sub_protocol_id: oldPosition.type,
    triggerEvent,
    points: JSON.stringify(groupAndSumPoints(points)),
    pointsBreakDown: JSON.stringify(points),
    prevBalance: oldPosition.balance,
    newBalance: newPosition.balance,
    prevTokenBalances: JSON.stringify(oldPosition.tokenBalances),
    newTokenBalances: JSON.stringify(newPosition.tokenBalances),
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

function isProtocolAddress(address: string): boolean {
  return (
    isNullAddress(address) ||
    address === config.penpie?.proxy ||
    address === config.equilibria?.proxy || 
    address === config.LP
  );
}
