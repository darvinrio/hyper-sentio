import { EthContext, isNullAddress } from "@sentio/sdk/eth";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { ERC20State } from "./types.js";
import { AccountBorrow, PositionType } from "./schema/schema.js";
import { getProtocolState } from "./state.js";
import { PointOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { groupAndSumPoints } from "@swell-network/swentio-utils/dist/shared/utils.js";
import {
  findSubAccountId,
  getEulerScaledBorrowBalance,
  getOwner,
} from "./eulerUtils.js";
import { EVCProcessor } from "./types/eth/evc.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];

// tracking debt updates via EVC
EVCProcessor.bind({
  address: config.evc,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventAccountStatusCheck(
    async (event, ctx) => {
      const { account, controller } = event.args;
      await updateOneBorrow(ctx, account, event.name);
    },
    EVCProcessor.filters.AccountStatusCheck(null, config.debtVaultAddress),
  )
  .onTimeInterval(
    async (_, ctx) => {
      await updateAllAccountsBorrow(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

async function updateAllAccountsBorrow(ctx: EthContext, triggerEvent: string) {
  const accounts = await ctx.store.list(AccountBorrow);
  let newAccounts: AccountBorrow[] = [];
  let accountUpdatePromises: Promise<void>[] = [];
  const protocolState = await getProtocolState(ctx, triggerEvent);
  accounts.map(async (account) => {
    const newAccount = new AccountBorrow({
      id: account.id,
      owner: account.owner,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      debtBalance: account.debtBalance,
      scaledBalance: account.scaledBalance,
      scalingFactor: account.scalingFactor,
    });
    newAccounts.push(newAccount);
    accountUpdatePromises.push(
      processAccount(ctx, protocolState, account, newAccount, triggerEvent),
    );
  });
  await Promise.all([...accountUpdatePromises, ctx.store.upsert(newAccounts)]);
}

async function updateOneBorrow(
  ctx: EthContext,
  address: string,
  triggerEvent: string,
) {
  if (isNullAddress(address)) {
    return;
  }
  const protocolState = await getProtocolState(ctx, triggerEvent);
  let account = await ctx.store.get(AccountBorrow, address);
  if (!account) {
    const owner = await getOwner(ctx, address);
    account = new AccountBorrow({
      id: address,
      owner: owner,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      debtBalance: 0n,
      scaledBalance: BigDecimal(0),
      scalingFactor: BigDecimal(1),
    });
  }
  const [debtBalance, scaledBalance, scalingFactor] =
    await getEulerScaledBorrowBalance(ctx, address, config);
  const newAccount = new AccountBorrow({
    id: account.id,
    owner: account.owner,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    debtBalance: debtBalance.valueOf(),
    scaledBalance: scaledBalance,
    scalingFactor: scalingFactor,
  });
  if (newAccount.scaledBalance.eq(0)) {
    await ctx.store.delete(AccountBorrow, account.id as string);
  } else {
    await ctx.store.upsert(newAccount);
  }

  await processAccount(ctx, protocolState, account, newAccount, "Transfer");
}

async function processAccount(
  ctx: EthContext,
  protocolState: ERC20State,
  oldAccount: AccountBorrow,
  newAccount: AccountBorrow,
  triggerEvent: string,
) {
  const prevUpdatedAt = oldAccount.updatedAt;
  const prevBalance = oldAccount.scaledBalance;

  const newUpdatedAt = newAccount.updatedAt;
  const newBalance = newAccount.scaledBalance;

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

  const newBalanceUSD = newBalance.times(protocolState.usdPrice);

  ctx.eventLogger.emit("account_snapshot", {
    sub_protocol_id: PositionType.Borrow,
    subAccountId: findSubAccountId(
      oldAccount.owner as string,
      oldAccount.id as string,
    ).toString(),
    id: oldAccount.id,
    account: oldAccount.owner,
    triggerEvent,
    points: JSON.stringify(groupAndSumPoints(points)),
    pointsBreakDown: JSON.stringify(points),
    prevBalance,
    newBalance,
    prevUpdatedAt,
    newUpdatedAt,
    balanceHours,
    newBalanceUSD,
    // debug
    prevDebtBalance: oldAccount.debtBalance.scaleDown(
      config.debtUnderlying.decimals,
    ),
    newDebtBalance: newAccount.debtBalance.scaleDown(
      config.debtUnderlying.decimals,
    ),
    prevScaledBalance: oldAccount.scaledBalance,
    newScaledBalance: newAccount.scaledBalance,
    prevScalingFactor: oldAccount.scalingFactor,
    newScalingFactor: newAccount.scalingFactor,
  });
}
