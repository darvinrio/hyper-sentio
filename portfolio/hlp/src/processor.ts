import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { ERC20Context } from "@sentio/sdk/eth/builtin/erc20";
import { getProvider, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { Account, ProtocolState } from "./schema/schema.js";
import {
  NucleusAccountantWithRateProvidersContext,
  NucleusAccountantWithRateProvidersProcessor,
} from "./types/eth/nucleusaccountantwithrateproviders.js";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { groupAndSumPoints } from "@swell-network/swentio-utils/dist/shared/utils.js";
import { PointOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { TotalAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { AtomicQueueProcessor } from "./types/eth/atomicqueue.js";

const config = configs[deploymentID];
const vaultType = config.vaultType;

ERC20Processor.bind({
  address: config.vaultAddress,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    let triggerEvent = "Transfer";
    if (isNullAddress(from)) {
      triggerEvent = "Mint";
      await processStateUpdate(ctx, value, 0n, event.name);
    }
    if (isNullAddress(to)) {
      triggerEvent = "Burn";
      await processStateUpdate(ctx, -value, 0n, event.name);
    }
    if (config.atomicWithdrawal?.solver === to) {
      triggerEvent = "AtomicWithdrawal";
    }
    if (from === to) {
      await processTransfer(ctx, from, 0n, triggerEvent);
      return;
    }
    await Promise.all([
      processTransfer(ctx, from, -value, triggerEvent),
      processTransfer(ctx, to, value, triggerEvent),
    ]);
  })
  .onTimeInterval(
    async (_, ctx) => {
      await processStateUpdate(ctx, 0n, 0n, "TimeInterval");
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

if (config.atomicWithdrawal) {
  AtomicQueueProcessor.bind({
    address: config.atomicWithdrawal.queue,
    network: config.network,
    startBlock: config.startBlock,
  })
    .onEventAtomicRequestUpdated(async (event, ctx) => {
      ctx.eventLogger.emit("atomic_request_updated", {
        triggerEvent: event.name,
        user: event.args.user,
        offerToken: event.args.offerToken,
        wantToken: event.args.wantToken,
        amount: event.args.amount,
        deadline: event.args.deadline,
        minPrice: event.args.minPrice,
        evtTimestamp: event.args.timestamp,
      });
    })
    .onEventAtomicRequestFulfilled(async (event, ctx) => {
      ctx.eventLogger.emit("atomic_request_fulfilled", {
        triggerEvent: event.name,
        user: event.args.user,
        offerToken: event.args.offerToken,
        wantToken: event.args.wantToken,
        offerAmountSpent: event.args.offerAmountSpent,
        wantAmountReceived: event.args.wantAmountReceived,
        evtTimestamp: event.args.timestamp,
      });
    });
}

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
  const underlyingPrice = await getUsdExchangeRate(
    ctx,
    config.underlyingAddress,
  );
  if (!prevState) {
    const initialState = new ProtocolState({
      id: "latest",
      updatedAt: BigInt(ctx.timestamp.getTime()),
      exchangeRate: 10n ** BigInt(config.decimals),
      totalSupply: supplyDelta,
      rateUpdatedAt: BigInt(ctx.timestamp.getTime()),
      supplyUpdatedAt: BigInt(ctx.timestamp.getTime()),
      apr: BigDecimal(0),
      underlyingPrice: underlyingPrice,
    });
    await ctx.store.upsert(initialState);
    return;
  }
  let apr = prevState.apr;
  if (newRate != 0n) {
    // APR calculation
    const startRate = config.annualizeApr?.initialRate ?? BigDecimal(1);
    const startBlock = await getProvider(ctx.chainId).getBlock(
      config.startBlock,
    );
    const startDate = new Date(
      config.annualizeApr?.startDate ?? startBlock?.timestamp ?? 0,
    );

    const timeElapsedSeconds =
      (BigInt(ctx.timestamp.getTime()) - BigInt(startDate.getTime())) / 1000n;
    const rateChange = newRate.scaleDown(config.decimals).div(startRate);

    apr = rateChange
      .minus(1)
      .div(timeElapsedSeconds.asBigDecimal().div(365 * 24 * 3600))
      .times(100);
  }

  const newState = new ProtocolState({
    id: "latest",
    updatedAt: BigInt(ctx.timestamp.getTime()),
    exchangeRate: newRate === 0n ? prevState.exchangeRate : newRate,
    totalSupply: prevState.totalSupply + supplyDelta,
    rateUpdatedAt:
      newRate === 0n
        ? prevState.rateUpdatedAt
        : BigInt(ctx.timestamp.getTime()),
    supplyUpdatedAt:
      supplyDelta === 0n
        ? prevState.supplyUpdatedAt
        : BigInt(ctx.timestamp.getTime()),
    apr: apr,
    underlyingPrice: underlyingPrice,
  });


  const supplyUsd = newState.totalSupply
    .scaleDown(config.decimals)
    .times(newState.exchangeRate.scaleDown(config.decimals))
    .times(underlyingPrice);

  const totalApr: TotalAprOutput = {
    apr: newState.apr.decimalPlaces(4).toNumber(),
    aprType: "SINGLE",
  };
  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    prevExchangeRate: prevState.exchangeRate.scaleDown(config.decimals),
    newExchangeRate: newState.exchangeRate.scaleDown(config.decimals),
    prevUpdatedAt: prevState.updatedAt,
    newUpdatedAt: newState.updatedAt,
    oldTotalSupply: prevState.totalSupply.scaleDown(config.decimals),
    newTotalSupply: newState.totalSupply.scaleDown(config.decimals),
    rateUpdatedAt: newState.rateUpdatedAt,
    prevRateUpdatedAt: prevState.rateUpdatedAt,
    supplyUsd: supplyUsd,
    apr: newState.apr,
    totalApr: JSON.stringify(totalApr),
  });
  await ctx.store.upsert(newState);
}

async function processTransfer(
  ctx: ERC20Context,
  address: string,
  amountDelta: bigint,
  triggerEvent: string,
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

  await processAccount(ctx, account, newAccount, triggerEvent);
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

    const pointSpeed = newBalance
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

  const latestState = await ctx.store.get(ProtocolState, "latest");
  const rate = latestState
    ? latestState.exchangeRate.scaleDown(config.decimals)
    : BigDecimal(1);
  const underlyingPrice = latestState
    ? latestState.underlyingPrice
    : await getUsdExchangeRate(ctx, config.underlyingAddress);
  const newBalanceUSD = newBalance.times(rate).times(underlyingPrice);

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
