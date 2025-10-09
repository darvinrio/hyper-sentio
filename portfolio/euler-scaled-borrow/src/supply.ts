import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { AccountSupply, PositionType } from "./schema/schema.js";
import { findSubAccountId, getOwner } from "./eulerUtils.js";
import { ERC20State } from "./types.js";
import { PointOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { groupAndSumPoints } from "@swell-network/swentio-utils/dist/shared/utils.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

const config = configs[deploymentID];

export async function updateAllAccountsSupply(
  ctx: EthContext,
  protocolState: ERC20State,
  triggerEvent: string,
) {
  const accounts = await ctx.store.list(AccountSupply);
  let newAccounts: AccountSupply[] = [];
  let accountUpdatePromises: Promise<void>[] = [];
  accounts.map(async (account) => {
    const newAccount = new AccountSupply({
      id: account.id,
      owner: account.owner,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: account.balance,
    });
    newAccounts.push(newAccount);
    accountUpdatePromises.push(
      processSupplyAccount(
        ctx,
        protocolState,
        account,
        newAccount,
        triggerEvent,
      ),
    );
  });
  await Promise.all([...accountUpdatePromises, ctx.store.upsert(newAccounts)]);
}

export async function updateOneSupply(
  ctx: EthContext,
  protocolState: ERC20State,
  address: string,
) {
  if (isNullAddress(address)) {
    return;
  }
  let account = await ctx.store.get(AccountSupply, address);
  if (!account) {
    const owner = await getOwner(ctx, address);
    account = new AccountSupply({
      id: address,
      owner: owner,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: 0n,
    });
  }
  const newBalance = await getERC20ContractOnContext(
    ctx,
    config.debtVaultAddress,
  ).balanceOf(address);
  const newAccount = new AccountSupply({
    id: account.id,
    owner: account.owner,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: newBalance,
  });
  if (newAccount.balance === 0n) {
    await ctx.store.delete(AccountSupply, account.id as string);
  } else {
    await ctx.store.upsert(newAccount);
  }

  await processSupplyAccount(
    ctx,
    protocolState,
    account,
    newAccount,
    "Transfer",
  );
}

export async function processSupplyAccount(
  ctx: EthContext,
  protocolState: ERC20State,
  oldAccount: AccountSupply,
  newAccount: AccountSupply,
  triggerEvent: string,
) {
  const prevUpdatedAt = oldAccount.updatedAt;
  const prevBalance = oldAccount.balance.scaleDown(
    config.debtUnderlying.decimals,
  );

  const newUpdatedAt = newAccount.updatedAt;
  const newBalance = newAccount.balance.scaleDown(
    config.debtUnderlying.decimals,
  );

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
    sub_protocol_id: PositionType.Supply,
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
  });
}
