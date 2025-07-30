import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { PositionState, PositionType } from "./schema/schema.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { GroupedPoints, PointOutput, PoolState } from "./types.js";
import { getProtocolState } from "./state.js";
import { BunniHookProcessor } from "./types/eth/bunnihook.js";
import { BunniMasterProcessor } from "./types/eth/bunnimaster.js";
import { BunniTokenProcessor } from "./types/eth/bunnitoken.js";

const config = configs[deploymentID];

BunniTokenProcessor.bind({
  network: config.network,
  address: config.bunniToken,
  startBlock: config.startBlock,
})
  .onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    const poolState = await getProtocolState(ctx, "Transfer");
    if (from === to) {
      await updateOne(ctx, poolState, from, 0n, "PoolTransfer");
      return;
    }
    await Promise.all([
      updateOne(ctx, poolState, from, -value, "PoolTransfer"),
      updateOne(ctx, poolState, to, value, "PoolTransfer"),
    ]);
  })
  .onTimeInterval(
    async (_, ctx) => {
      await updateAll(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

BunniMasterProcessor.bind({
  network: config.network,
  address: config.bunniMaster,
  startBlock: config.startBlock,
})
  .onEventJoinRecurPool(async (event, ctx) => {
    const { sender, key } = event.args;
    const { stakeToken, rewardToken, duration } = key;
    if (stakeToken != config.bunniToken) {
      return;
    }
    const poolState = await getProtocolState(ctx, event.name);
    await flipOne(
      ctx,
      poolState,
      PositionType.LP,
      PositionType.GAUGE,
      sender,
      event.name,
    );
  })
  .onEventExitRecurPool(async (event, ctx) => {
    const { sender, key } = event.args;
    const { stakeToken, rewardToken, duration } = key;
    if (stakeToken != config.bunniToken) {
      return;
    }
    const poolState = await getProtocolState(ctx, event.name);
    await flipOne(
      ctx,
      poolState,
      PositionType.GAUGE,
      PositionType.LP,
      sender,
      event.name,
    );
  })
  .onEventClaimRecurPoolReward(async (event, ctx) => {
    const { key, incentiveToken, reward, recipient, sender } = event.args;
    const { stakeToken, rewardToken, duration } = key;
    if (stakeToken != config.bunniToken) {
      return;
    }
    const poolState = await getProtocolState(ctx, event.name);
    await updateOne(ctx, poolState, sender, 0n, event.name);
  });

BunniHookProcessor.bind({
  network: config.network,
  address: config.bunniHook,
  startBlock: config.startBlock,
}).onEventSwap(async (event, ctx) => {
  const id = event.args.id;
  if (id === config.poolId) {
    await updateAll(ctx, "HookSwap");
  }
});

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
  address: string,
  deltaAmount: bigint,
  triggerEvent: string,
) {
  if (isProtocolAddress(address)) {
    return;
  }
  const id = address;
  let position = await ctx.store.get(PositionState, id);
  if (!position) {
    position = new PositionState({
      id: id,
      address: address,
      type: PositionType.LP,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: BigDecimal(0),
      tokenBalances: poolState.supplyBreakdown.map((tokenBalance) =>
        BigDecimal(0),
      ),
    });
  }

  const balance = position.balance.plus(
    deltaAmount.scaleDown(config.bunniDecimals),
  );
  const newBalanceBreakdown = poolState.supplyBreakdown.map((tokenBalance) =>
    tokenBalance.native.times(balance).div(poolState.supply),
  );

  const newPosition = new PositionState({
    id: id,
    address: address,
    type: position.type,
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

async function flipOne(
  ctx: EthContext,
  poolState: PoolState,
  fromPositionType: PositionType,
  toPositionType: PositionType,
  address: string,
  triggerEvent: string,
) {
  const positions = await ctx.store.list(PositionState, [
    { field: "type", op: "=", value: fromPositionType },
    { field: "id", op: "=", value: address },
  ]);
  if (positions.length > 1) {
    throw new Error(
      `Position size more that 1; Positions: ${JSON.stringify(positions)}`,
    ); // -> should be impossible
  }
  if (!positions[0]) {
    return;
  }
  const fromPosition = positions[0];
  const newFromPosition = new PositionState({
    id: fromPosition.id,
    address: address,
    type: fromPosition.type,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: BigDecimal(0),
    tokenBalances: poolState.supplyBreakdown.map((tokenBalance) =>
      BigDecimal(0),
    ),
  });

  const oldToPosition = new PositionState({
    id: fromPosition.id,
    address: address,
    type: toPositionType,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: BigDecimal(0),
    tokenBalances: poolState.supplyBreakdown.map((tokenBalance) =>
      BigDecimal(0),
    ),
  });

  const newToPosition = new PositionState({
    id: fromPosition.id,
    address: address,
    type: toPositionType,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: fromPosition.balance,
    tokenBalances: poolState.supplyBreakdown.map((tokenBalance) =>
      tokenBalance.native.times(fromPosition.balance).div(poolState.supply),
    ),
  });

  processPosition(ctx, poolState, fromPosition, newFromPosition, triggerEvent);
  processPosition(ctx, poolState, oldToPosition, newToPosition, triggerEvent);

  await ctx.store.delete(PositionState, address);
  await ctx.store.upsert(newToPosition);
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
  const pointMap = config.tokens.map((token) => token.points);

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
  return isNullAddress(address);
}
