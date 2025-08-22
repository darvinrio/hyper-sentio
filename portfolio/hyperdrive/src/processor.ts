import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { IMarketProcessor } from "./types/eth/imarket.js";
import { Account } from "./schema/schema.js";
import { PointOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { groupAndSumPoints } from "@swell-network/swentio-utils/dist/shared/utils.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";

const config = configs[deploymentID];

IMarketProcessor.bind({
  address: config.marketAddress,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventSupplyCollateral(async (event, ctx) => {
    const { account, amount, caller, marketId, supplier, timestamp, token} = event.args;
    const protocolState = await getProtocolState(ctx,event.name);
    await processTransfer(
      ctx,
      account,
      amount,
      event.name,
    );
  })
  .onEventWithdrawCollateral(async (event, ctx) => {
    const { account, amount, caller, marketId, receiver, timestamp, token } = event.args;
    const protocolState = await getProtocolState(ctx,event.name);
    await processTransfer(
      ctx,
      account,
      amount,
      event.name,
    );
  })
  .onTimeInterval(
    async (_, ctx) => {
      await updateAllAccounts(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );


async function updateAllAccounts(
  ctx: EthContext,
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

async function processTransfer(
  ctx: EthContext,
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
  ctx: EthContext,
  oldAccount: Account,
  newAccount: Account,
  triggerEvent: string,
) {
  const prevUpdatedAt = oldAccount.updatedAt;
  const prevBalance = oldAccount.balance.scaleDown(config.collateral.decimals);

  const newUpdatedAt = newAccount.updatedAt;
  const newBalance = newAccount.balance.scaleDown(config.collateral.decimals);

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
    : await getUsdExchangeRate(ctx, config.collateral);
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
