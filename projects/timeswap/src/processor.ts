import { ERC1155Processor } from "@sentio/sdk/eth/builtin";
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

const config = configs[deploymentID];

ERC1155Processor.bind({
  network: config.network,
  address: config.erc1155TokenAddress,
  // startBlock:
}).onEventTransferSingle(async (event, ctx) => {
  const { from, id, operator, to, value } = event.args;

  // const protocolState = await getProtocolState(ctx, "Transfer");
  const protocolState: any = [];
  if (from === to) {
    await updateOne(ctx, from, PositionType.Supply, value, event.name);
    return;
  }
  await Promise.all([
    updateOne(ctx, from, PositionType.Supply, -value, event.name),
    updateOne(ctx, to, PositionType.Supply, value, event.name),
  ]);
});

async function updateOne(
  ctx: EthContext,
  // poolState: FraxlendState,
  address: string,
  positionType: PositionType,
  deltaAmount: bigint,
  triggerEvent: string,
) {
  const id = address + "_" + positionType;
  let position = await ctx.store.get(PositionState, id);
  if (!position) {
    position = new PositionState({
      id: id,
      type: positionType,
      address: address,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: BigDecimal(0),
    });
  }

  const decimals = positionTypeToTokenConfig(positionType).token.decimals;
  const balance = position.balance.plus(deltaAmount.scaleDown(decimals));

  const newPosition = new PositionState({
    id: id,
    address: address,
    type: positionType,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: balance,
  });

  processPosition(
    ctx, //poolState,
    position,
    newPosition,
    triggerEvent,
  );
  if (newPosition.balance.eq(0)) {
    await ctx.store.delete(PositionState, newPosition.id as string);
  } else {
    await ctx.store.upsert(newPosition);
  }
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
