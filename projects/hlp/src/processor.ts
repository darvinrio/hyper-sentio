import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { ERC20Context } from "@sentio/sdk/eth/builtin/erc20";
import { isNullAddress } from "@sentio/sdk/eth";
import { Account } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { GroupedPoints, PointOutput } from "./types.js";

const config = configs[deploymentID];
const vaultType = config.vaultType;

ERC20Processor.bind({
  address: config.vaultAddress,
  network: config.network,
  startBlock: config.startBlock,
}).onEventTransfer(async (event, ctx) => {
  const { from, to, value } = event.args;
  if (from === to) {
    await processTransfer(ctx, from, 0n);
    return;
  }
  await Promise.all([
    processTransfer(ctx, from, -value),
    processTransfer(ctx, to, value),
  ]);
});

async function processTransfer(
  ctx: ERC20Context,
  address: string,
  amountDelta: bigint,
) {
  if (isNullAddress(address)) {
    return;
  }

  let account = await ctx.store.get(Account, address);
  if (!account) {
    account = new Account({
      id: address,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: 0n,
    });
  }

  const newAccount = new Account({
    id: account.id,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: account.balance + amountDelta,
  });
  if (newAccount.balance === 0n) {
    await ctx.store.delete(Account, account.id as string);
  } else {
    await ctx.store.upsert(newAccount);
  }

  await processAccount(ctx, account, newAccount, "Transfer");
}

async function processAccount(
  ctx: ERC20Context,
  oldAccount: Account,
  newAccount: Account,
  triggerEvent: string,
) {
  const prevUpdatedAt = oldAccount.updatedAt;
  const prevBalance = oldAccount.balance.scaleDown(config.decimals);

  const newUpdatedAt = newAccount.updatedAt;
  const newBalance = newAccount.balance.scaleDown(config.decimals);

  const deltaSeconds = (newUpdatedAt - prevUpdatedAt) / 1000n;
  const hoursElapsed = deltaSeconds.asBigDecimal().div(3600);
  const balanceHours = prevBalance.times(hoursElapsed);

  const points: PointOutput[] = config.points.map((point) => {
    const {
      campaignId,
      pointId,
      pointName,
      startTimestamp,
      endTimestamp,
      baseRatePerHour,
      multiplier,
    } = point;

    const minTimestamp =
      endTimestamp < newUpdatedAt ? endTimestamp : newUpdatedAt;
    const maxTimestamp =
      startTimestamp > prevUpdatedAt ? startTimestamp : prevUpdatedAt;
    const pointSeconds =
      minTimestamp > maxTimestamp ? minTimestamp - maxTimestamp : 0n;
    const pointHours = pointSeconds.asBigDecimal().div(3600);

    const pointsEarned = prevBalance
      .times(pointHours)
      .times(baseRatePerHour)
      .times(multiplier);

    return {
      campaignId,
      pointId,
      pointName,
      pointSeconds,
      pointsEarned,
    };
  });

  ctx.eventLogger.emit("account_snapshot", {
    account: oldAccount.id,
    triggerEvent,
    points: JSON.stringify(groupAndSumPoints(points)),
    pointsBreakDown: JSON.stringify(points),
    prevBalance,
    newBalance,
    prevUpdatedAt,
    newUpdatedAt,
    balanceHours,
  });
}

function groupAndSumPoints(points: PointOutput[]): GroupedPoints[] {
  const groupedMap = new Map<string, GroupedPoints>();

  points.forEach((point) => {
    const key = `${point.pointId}-${point.pointName}`;

    if (groupedMap.has(key)) {
      const existing = groupedMap.get(key)!;
      existing.totalPointsEarned = existing.totalPointsEarned.plus(
        point.pointsEarned,
      );
    } else {
      groupedMap.set(key, {
        pointId: point.pointId,
        pointName: point.pointName,
        totalPointsEarned: point.pointsEarned,
      });
    }
  });

  return Array.from(groupedMap.values());
}
