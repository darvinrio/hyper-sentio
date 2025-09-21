import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { ERC20State } from "./types.js";
import { getOwner } from "./eulerUtils.js";
import { AccountSupply } from "./schema/schema.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { processSupplyAccount } from "./supply.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];

export async function updateOneEarnSupply(
  ctx: EthContext,
  protocolState: ERC20State,
  address: string,
) {
  if (isNullAddress(address)) {
    return;
  }
  const earnVaultAddress = ctx.address;
  const id = `${address}_${earnVaultAddress}`;
  let account = await ctx.store.get(AccountSupply, id);
  if (!account) {
    const owner = await getOwner(ctx, address).catch(() => address);
    account = new AccountSupply({
      id: id,
      owner: owner,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: 0n,
    });
  }
  const newBalance = await getERC20ContractOnContext(
    ctx,
    ctx.address,
  ).balanceOf(address);
  const shareRatio = await getEarnShareRatio(ctx);
  const newBalanceScaled = BigInt(
    newBalance
      .scaleDown(config.debtUnderlying.decimals)
      .times(shareRatio)
      .times(10 ** config.debtUnderlying.decimals)
      .toString(),
  );
  const newAccount = new AccountSupply({
    id: account.id,
    owner: account.owner,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: newBalanceScaled,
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

async function getEarnShareRatio(ctx: EthContext): Promise<BigDecimal> {
  const [vaultTotalSupplyRaw, vaultLendingRaw] = await Promise.all([
    getERC20ContractOnContext(ctx, ctx.address).totalSupply(),
    getERC20ContractOnContext(ctx, config.debtVaultAddress).balanceOf(
      ctx.address,
    ),
  ]);

  const vaultTotalSupply = vaultTotalSupplyRaw.scaleDown(
    config.debtUnderlying.decimals,
  );
  const vaultLending = vaultLendingRaw.scaleDown(
    config.debtUnderlying.decimals,
  );
  const shareRatio = vaultTotalSupply.eq(0)
    ? BigDecimal(0)
    : vaultLending.div(vaultTotalSupply);
  ctx.eventLogger.emit("euler_earn", {
    vaultTotalSupply: vaultTotalSupply,
    vaultLending: vaultLending,
    shareRatio: shareRatio,
  });
  return shareRatio;
}
