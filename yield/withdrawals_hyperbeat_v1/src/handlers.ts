import { EthContext } from "@sentio/sdk/eth";
import { Withdrawal } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import {
  getHypeExchangeRate,
  getUsdExchangeRate,
} from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { vaultType } from "./config.js";
import { RedemptionVaultConfig } from "./types.js";
import { getFeedAggregatorContractOnContext } from "./types/eth/feedaggregator.js";

// Helper function to create withdrawal ID
export function createWithdrawalId(
  user: string,
  symbol: string,
  id: string
): string {
  return `${user}_${symbol.toLowerCase()}_${id}`;
}

// Helper function to create withdrawal object
export function createWithdrawal(
  id: string,
  requestId: bigint | string,
  user: string,
  tokenAddress: string,
  amount: BigDecimal,
  symbol: string,
  underlyingTokenAddress: string = HYPEREVM_TOKEN_ADDRESSES.WHYPE
): Withdrawal {
  return new Withdrawal({
    id,
    account: user,
    requestId: requestId.toString(),
    vault: tokenAddress,
    amountTarget: amount,
    symbol,
    underlyingToken: underlyingTokenAddress,
  });
}

// Helper function to create zero withdrawal for deletion
export function createZeroWithdrawal(
  id: string,
  requestId: bigint | string,
  user: string,
  tokenAddress: string,
  symbol: string,
  existingWithdrawal?: Withdrawal | null,
  underlyingTokenAddress: string = HYPEREVM_TOKEN_ADDRESSES.WHYPE
): Withdrawal {
  return new Withdrawal({
    id,
    account: existingWithdrawal?.account || user,
    requestId: requestId.toString(),
    vault: tokenAddress,
    amountTarget: BigDecimal(0),
    symbol,
    underlyingToken:
      existingWithdrawal?.underlyingToken || underlyingTokenAddress,
  });
}

// Helper function to handle withdrawal completion (cancellation/confirmation/claim)
export async function handleWithdrawalCompletion(
  ctx: EthContext,
  vault: RedemptionVaultConfig,
  id: string,
  requestId: bigint | string,
  user: string,
  tokenAddress: string,
  symbol: string,
  eventName: string
): Promise<void> {
  const existingWithdrawal = await ctx.store.get(Withdrawal, id);
  const newWithdrawal = createZeroWithdrawal(
    id,
    requestId,
    user,
    tokenAddress,
    symbol,
    existingWithdrawal
  );
  await logOne(ctx, vault, newWithdrawal, eventName);
  await ctx.store.delete(Withdrawal, id);
}

// Helper function to create event log data
export function createEventLogData(
  withdrawal: Withdrawal,
  vault: RedemptionVaultConfig,
  triggerEvent: string,
  underlyingUsdPrice: BigDecimal,
  timestamp: number,
  rate: BigDecimal,
  apr: BigDecimal
) {
  const balance = withdrawal.amountTarget;
  const usdBalance = underlyingUsdPrice.times(balance).times(rate);
  const protocolId = `withdrawal_${withdrawal.symbol.toLowerCase()}_999`;
  const vaultName = `unstaking ${withdrawal.symbol}`;

  return {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: withdrawal.vault,
    eventName: triggerEvent,
    account: withdrawal.account,
    balance: balance,
    balanceUsd: usdBalance,
    lastUpdatedAt: timestamp,
    lastApr: apr,
    lastRate: rate,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),
    withdrawalId: withdrawal.id,
  };
}

export async function logOne(
  ctx: EthContext,
  vault: RedemptionVaultConfig,
  withdrawal: Withdrawal,
  triggerEvent: string
) {
  const underlyingUsdPrice = await getUsdExchangeRate(
    ctx,
    vault.vaultUnderlying.address
  );
  const now = Number(BigInt(ctx.timestamp.getTime() / 1000));
  const [rate, apr] = await Promise.all([
    getHypeExchangeRate(ctx, withdrawal.underlyingToken),
    getAPR(ctx, withdrawal.underlyingToken, vault.vaultUnderlying.decimals),
  ]);
  const eventData = createEventLogData(
    withdrawal,
    vault,
    triggerEvent,
    underlyingUsdPrice,
    now,
    rate,
    apr
  );
  ctx.eventLogger.emit("yieldBalance", eventData);
}

export async function logAll(
  ctx: EthContext,
  vault: RedemptionVaultConfig,
  triggerEvent: string
) {
  const underlyingUsdPrice = await getUsdExchangeRate(
    ctx,
    vault.vaultUnderlying.address
  );
  const withdrawals = await ctx.store.list(Withdrawal, [
    { field: "vault", op: "=", value: vault.vaultToken.address },
  ]);
  const now = Number(BigInt(ctx.timestamp.getTime() / 1000));

  const [rate, apr] = await Promise.all([
    getHypeExchangeRate(ctx, vault.vaultUnderlying.address),
    getAPR(ctx, vault.vaultUnderlying.address, vault.vaultUnderlying.decimals),
  ]);

  for (const withdrawal of withdrawals) {
    const eventData = createEventLogData(
      withdrawal,
      vault,
      triggerEvent,
      underlyingUsdPrice,
      now,
      rate,
      apr
    );
    ctx.eventLogger.emit("yieldBalance", eventData);
  }
}

export async function getMidasExchangeRate(
  ctx: EthContext,
  vault: RedemptionVaultConfig
) {
  const midasFeed = getFeedAggregatorContractOnContext(ctx, vault.oracle);
  const latestRoundData = await midasFeed.latestRoundData();
  return latestRoundData.answer.scaleDown(vault.oracleDecimals);
}
