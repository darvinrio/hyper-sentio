import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { ERC20Context } from "@sentio/sdk/eth/builtin/erc20";
import { isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { Account, ProtocolState } from "./schema/schema.js";
import {
  NucleusAccountantWithRateProvidersContext,
  NucleusAccountantWithRateProvidersProcessor,
} from "./types/eth/nucleusaccountantwithrateproviders.js";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { GroupedPoints, PointOutput } from "./types.js";

const config = configs[deploymentID];
const vaultType = config.vaultType;

ERC20Processor.bind({
  address: config.vaultAddress,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    if (isNullAddress(from)) {
      await processStateUpdate(ctx, value, 0n, event.name);
    }
    if (isNullAddress(to)) {
      await processStateUpdate(ctx, -value, 0n, event.name);
    }
    if (from === to) {
      await processTransfer(ctx, from, 0n);
      return;
    }
    await Promise.all([
      processTransfer(ctx, from, -value),
      processTransfer(ctx, to, value),
    ]);
  })
  .onTimeInterval(
    async (_, ctx) => {
      await updateAllAccounts(ctx, "TimeInterval");
    },
    4 * 60, // 4 hours
    4 * 60, // 4 hours
  );

NucleusAccountantWithRateProvidersProcessor.bind({
  address: config.accountantAddress,
  network: config.network,
  startBlock: config.startBlock,
}).onEventExchangeRateUpdated(async (event, ctx) => {
  const { currentTime, oldRate, newRate } = event.args;
  await processStateUpdate(ctx, 0n, newRate, event.name);
  await updateAllAccounts(ctx, event.name);
});

async function updateAllAccounts(
  ctx: NucleusAccountantWithRateProvidersContext | ERC20Context,
  triggerEvent: string,
) {
  const accounts = await ctx.store.list(Account);
  if (accounts.length === 0) {
    return;
  }
  let newAccounts: Account[] = [];
  let accountUpdatePromises: Promise<void>[] = [];
  accounts.map(async (account) => {
    const newAccount = new Account({
      id: account.id,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: account.balance,
    });
    newAccounts.push(newAccount);
    accountUpdatePromises.push(
      processAccount(ctx, account, newAccount, triggerEvent),
    );
  });
  await Promise.all([...accountUpdatePromises, ctx.store.upsert(newAccounts)]);
}

async function processStateUpdate(
  ctx: NucleusAccountantWithRateProvidersContext | ERC20Context,
  supplyDelta: bigint,
  newRate: bigint,
  triggerEvent: string,
) {
  const prevState = await ctx.store.get(ProtocolState, "latest");
  if (!prevState) {
    const initialState = new ProtocolState({
      id: "latest",
      updatedAt: BigInt(ctx.timestamp.getTime()),
      exchangeRate: 10n ** BigInt(config.decimals),
      totalSupply: 0n,
    });
    await ctx.store.upsert(initialState);
    return;
  }
  if (newRate === 0n) {
    newRate = prevState.exchangeRate;
  }
  const newState = new ProtocolState({
    id: "latest",
    updatedAt: BigInt(ctx.timestamp.getTime()),
    exchangeRate: newRate,
    totalSupply: prevState.totalSupply + supplyDelta,
  });

  const supplyUSD = newState.totalSupply
    .scaleDown(config.decimals)
    .times(newState.exchangeRate.scaleDown(config.decimals));

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    prevExchangeRate: prevState.exchangeRate.scaleDown(config.decimals),
    prevUpdatedAt: prevState.updatedAt,
    newExchangeRate: newRate.scaleDown(config.decimals),
    newUpdatedAt: newState.updatedAt,
    oldTotalSupply: prevState.totalSupply.scaleDown(config.decimals),
    newTotalSupply: newState.totalSupply.scaleDown(config.decimals),
    supplyUSD: supplyUSD,
  });
  await ctx.store.upsert(newState);
}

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
  ctx: ERC20Context | NucleusAccountantWithRateProvidersContext,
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

    const calcStartTimestamp =
      startTimestamp < prevUpdatedAt ? prevUpdatedAt : startTimestamp;
    const calcEndTimestamp =
      endTimestamp > newUpdatedAt ? newUpdatedAt : endTimestamp;
    const pointSeconds = (calcEndTimestamp - calcStartTimestamp) / 1000n;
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
      calcStartTimestamp,
      calcEndTimestamp,
    };
  });

  const latestState = await ctx.store.get(ProtocolState, "latest");
  const rate = latestState
    ? latestState.exchangeRate.scaleDown(config.decimals)
    : BigDecimal(1);
  const newBalanceUSD = newBalance.times(rate);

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
    rate,
    newBalanceUSD,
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
