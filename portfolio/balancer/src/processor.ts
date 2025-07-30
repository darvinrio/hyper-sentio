import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { PositionState, PositionType } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { PoolState } from "./types.js";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { getProtocolState } from "./state.js";
import { PointOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { groupAndSumPoints } from "@swell-network/swentio-utils/dist/shared/utils.js";
import { Vault3Processor } from "./types/eth/vault3.js";
import { logSwap } from "./swap.js";

const config = configs[deploymentID];

ERC20Processor.bind({
  network: config.network,
  address: config.poolAddress,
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
  .onTimeInterval(
    async (_, ctx) => {
      const poolState = await getProtocolState(ctx, "TimeInterval");
      await updateAll(ctx, poolState, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

if (config.gauge) {
  ERC20Processor.bind({
    network: config.network,
    address: config.gauge.address,
    startBlock: config.gauge.startBlock,
  }).onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    const poolState = await getProtocolState(ctx, "GaugeTransfer");
    if (from === to) {
      await updateOne(
        ctx,
        poolState,
        PositionType.GAUGE,
        from,
        0n,
        "GaugeTransfer",
      );
      return;
    }
    await Promise.all([
      updateOne(
        ctx,
        poolState,
        PositionType.GAUGE,
        from,
        -value,
        "GaugeTransfer",
      ),
      updateOne(ctx, poolState, PositionType.GAUGE, to, value, "GaugeTransfer"),
    ]);
  });
}

if (config.aura) {
  ERC20Processor.bind({
    network: config.network,
    address: config.aura.address,
    startBlock: config.aura.startBlock,
  }).onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    const poolState = await getProtocolState(ctx, "AuraTransfer");
    if (from === to) {
      await updateOne(
        ctx,
        poolState,
        PositionType.AURA,
        from,
        0n,
        "AuraTransfer",
      );
      return;
    }
    await Promise.all([
      updateOne(
        ctx,
        poolState,
        PositionType.AURA,
        from,
        -value,
        "AuraTransfer",
      ),
      updateOne(ctx, poolState, PositionType.AURA, to, value, "AuraTransfer"),
    ]);
  });
}

const swapFilter = Vault3Processor.filters.Swap(config.poolAddress);
Vault3Processor.bind({
  network: config.network,
  address: config.vaultAddress,
  startBlock: config.startBlock,
}).onEventSwap(async (event, ctx) => {
  const poolState = await getProtocolState(ctx, event.name);
  await logSwap(ctx, poolState, event.args);
  await updateAll(ctx, poolState, "Swap");
}, swapFilter);

async function updateAll(
  ctx: EthContext,
  poolState: PoolState,
  triggerEvent: string,
) {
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
      tokenBalances: [],
    });
  }

  const balance = position.balance.plus(
    deltaAmount.scaleDown(config.poolDecimals),
  );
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

function isProtocolAddress(address: string): boolean {
  return (
    isNullAddress(address) ||
    address === config.aura?.address ||
    address === config.gauge?.address
  );
}
