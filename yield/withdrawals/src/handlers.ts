import { EthContext } from "@sentio/sdk/eth";
import { Withdrawal } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";
import { DECIMALS, vaultType } from "./constants.js";

// Helper function to create withdrawal ID
export function createWithdrawalId(
  user: string,
  symbol: string,
  id: string,
): string {
  return `${user}_${symbol.toLowerCase()}_${id}`;
}

// Helper function to create withdrawal object
export function createWithdrawal(
  id: string,
  requestId: bigint | string,
  user: string,
  tokenAddress: string,
  amount: bigint,
  symbol: string,
): Withdrawal {
  return new Withdrawal({
    id,
    account: user,
    requestId: requestId.toString(),
    vault: tokenAddress,
    amountTarget: amount,
    symbol,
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
): Withdrawal {
  return new Withdrawal({
    id,
    account: existingWithdrawal?.account || user,
    requestId: requestId.toString(),
    vault: tokenAddress,
    amountTarget: BigInt(0),
    symbol,
  });
}

// Helper function to handle withdrawal completion (cancellation/confirmation/claim)
export async function handleWithdrawalCompletion(
  ctx: EthContext,
  id: string,
  requestId: bigint | string,
  user: string,
  tokenAddress: string,
  symbol: string,
  eventName: string,
): Promise<void> {
  const existingWithdrawal = await ctx.store.get(Withdrawal, id);
  const newWithdrawal = createZeroWithdrawal(
    id,
    requestId,
    user,
    tokenAddress,
    symbol,
    existingWithdrawal,
  );
  await logOne(ctx, newWithdrawal, eventName);
  await ctx.store.delete(Withdrawal, id);
}

// Helper function to create event log data
export function createEventLogData(
  withdrawal: Withdrawal,
  triggerEvent: string,
  hypeUsdPrice: BigDecimal,
  timestamp: number,
) {
  const balance = withdrawal.amountTarget;
  const balanceScaled = Number(balance) / 10 ** DECIMALS;
  const usdBalance = hypeUsdPrice.times(balanceScaled);
  const protocolId = `withdrawal_${withdrawal.symbol.toLowerCase()}_999`;
  const vaultName = `unstaking ${withdrawal.symbol}`;

  return {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: withdrawal.vault,
    eventName: triggerEvent,
    account: withdrawal.account,
    balance: balanceScaled,
    balanceUsd: usdBalance,
    lastUpdatedAt: timestamp,
    lastApr: BigDecimal(0),
    lastRate: BigDecimal(1),
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),
    withdrawalId: withdrawal.id,
  };
}

export async function logOne(
  ctx: EthContext,
  withdrawal: Withdrawal,
  triggerEvent: string,
) {
  const hypeUsdPrice = await getHypeUsdPrice(ctx);
  const now = Number(BigInt(ctx.timestamp.getTime() / 1000));
  const eventData = createEventLogData(
    withdrawal,
    triggerEvent,
    hypeUsdPrice,
    now,
  );
  ctx.eventLogger.emit("yieldBalance", eventData);
}

export async function logAll(ctx: EthContext, triggerEvent: string) {
  const hypeUsdPrice = await getHypeUsdPrice(ctx);
  const withdrawals = await ctx.store.list(Withdrawal);
  const now = Number(BigInt(ctx.timestamp.getTime() / 1000));

  for (const withdrawal of withdrawals) {
    const eventData = createEventLogData(
      withdrawal,
      triggerEvent,
      hypeUsdPrice,
      now,
    );
    ctx.eventLogger.emit("yieldBalance", eventData);
  }
}
