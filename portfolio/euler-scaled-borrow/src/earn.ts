import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { ERC20State } from "./types.js";
import { getOwner } from "./eulerUtils.js";
import { AccountEarnSupply, AccountSupply } from "./schema/schema.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { processSupplyAccount } from "./supply.js";
import { BigDecimal } from "@sentio/sdk";
import { checksumAddress } from "viem";

const config = configs[deploymentID];

export async function updateOneEarnSupply(
  ctx: EthContext,
  protocolState: ERC20State,
  address: string,
) {
  if (isNullAddress(address)) {
    return;
  }
  const earnVaultAddress = checksumAddress(ctx.address as `0x${string}`);
  const id = `${address}_${earnVaultAddress}`;
  let account = await ctx.store.get(AccountEarnSupply, id);
  if (!account) {
    const owner = await getOwner(ctx, address).catch(() => address);
    account = new AccountEarnSupply({
      id: id,
      owner: owner,
      earnVault: earnVaultAddress,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: 0n,
      ratio: BigDecimal(0),
    });
  }
  const newBalance = await getERC20ContractOnContext(
    ctx,
    earnVaultAddress,
  ).balanceOf(address);
  const shareRatio = await getEarnShareRatio(ctx);
  const newAccount = new AccountEarnSupply({
    id: account.id,
    owner: account.owner,
    earnVault: earnVaultAddress,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: newBalance,
    ratio: shareRatio,
  });
  if (newAccount.balance === 0n) {
    await ctx.store.delete(AccountEarnSupply, account.id as string);
  } else {
    await ctx.store.upsert(newAccount);
  }
  const [supplyAccount, newSupplyAccount] = await convertToSupplyAccount([
    account,
    newAccount,
  ]);

  await processSupplyAccount(
    ctx,
    protocolState,
    supplyAccount,
    newSupplyAccount,
    "Transfer",
  );
}

export async function updateAllEarnSupply(
  ctx: EthContext,
  protocolState: ERC20State,
  triggerEvent: string,
) {
  const earnVaultAddress = checksumAddress(ctx.address as `0x${string}`);
  const accounts = await ctx.store.list(AccountEarnSupply, [
    { field: "earnVault", op: "=", value: earnVaultAddress },
  ]);
  let newAccounts: AccountEarnSupply[] = [];
  let accountUpdatePromises: Promise<void>[] = [];
  const shareRatio = await getEarnShareRatio(ctx);
  accounts.map(async (account) => {
    const newAccount = new AccountEarnSupply({
      id: account.id,
      owner: account.owner,
      earnVault: account.earnVault,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      balance: account.balance,
      ratio: shareRatio,
    });
    newAccounts.push(newAccount);

    const [supplyAccount, newSupplyAccount] = await convertToSupplyAccount([
      account,
      newAccount,
    ]);
    accountUpdatePromises.push(
      processSupplyAccount(
        ctx,
        protocolState,
        supplyAccount,
        newSupplyAccount,
        triggerEvent,
      ),
    );
  });
  await Promise.all([...accountUpdatePromises, ctx.store.upsert(newAccounts)]);
}

async function getEarnShareRatio(ctx: EthContext): Promise<BigDecimal> {
  const earnVaultAddress = checksumAddress(ctx.address as `0x${string}`);
  const [vaultTotalSupplyRaw, vaultLendingRaw] = await Promise.all([
    getERC20ContractOnContext(ctx, earnVaultAddress).totalSupply(),
    getERC20ContractOnContext(ctx, config.debtVaultAddress).balanceOf(
      earnVaultAddress,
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

async function convertToSupplyAccount(
  accounts: AccountEarnSupply[],
): Promise<AccountSupply[]> {
  const accountSupplys = accounts.map((a) => {
    const balanceScaled = BigInt(
      a.balance
        .scaleDown(config.debtUnderlying.decimals)
        .times(a.ratio)
        .times(10 ** config.debtUnderlying.decimals)
        .decimalPlaces(0, BigDecimal.ROUND_DOWN)
        .toString(),
    );

    return new AccountSupply({
      id: a.id,
      owner: a.owner,
      updatedAt: a.updatedAt,
      balance: balanceScaled,
    });
  });

  return accountSupplys;
}
