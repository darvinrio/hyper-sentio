import { EthContext } from "@sentio/sdk/eth";
import { Withdrawal } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";
import { DECIMALS, vaultType } from "./constants.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { getHypeExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";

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
  underlyingTokenAddress: string = HYPEREVM_TOKEN_ADDRESSES.WHYPE,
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
  underlyingTokenAddress: string = HYPEREVM_TOKEN_ADDRESSES.WHYPE,
): Withdrawal {
  return new Withdrawal({
    id,
    account: existingWithdrawal?.account || user,
    requestId: requestId.toString(),
    vault: tokenAddress,
    amountTarget: BigInt(0),
    symbol,
    underlyingToken:
      existingWithdrawal?.underlyingToken || underlyingTokenAddress,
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
  rate: BigDecimal,
  apr: BigDecimal,
) {
  const balance = withdrawal.amountTarget;
  const balanceScaled = Number(balance) / 10 ** DECIMALS;
  const usdBalance = hypeUsdPrice.times(balanceScaled).times(rate);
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
    lastApr: apr,
    lastRate: rate,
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
  let rate: BigDecimal = BigDecimal(1);
  let apr: BigDecimal = BigDecimal(0);
  if (withdrawal.underlyingToken !== HYPEREVM_TOKEN_ADDRESSES.WHYPE) {
    [rate, apr] = await Promise.all([
      getHypeExchangeRate(ctx, withdrawal.underlyingToken),
      getAPR(ctx, withdrawal.underlyingToken, DECIMALS),
    ]);
  }
  const eventData = createEventLogData(
    withdrawal,
    triggerEvent,
    hypeUsdPrice,
    now,
    rate,
    apr,
  );
  ctx.eventLogger.emit("yieldBalance", eventData);
}

export async function logAll(ctx: EthContext, triggerEvent: string) {
  const hypeUsdPrice = await getHypeUsdPrice(ctx);
  const withdrawals = await ctx.store.list(Withdrawal);
  const now = Number(BigInt(ctx.timestamp.getTime() / 1000));

  // Collect unique underlying tokens (excluding WHYPE)
  const tokenSet = new Set<string>();
  for (const withdrawal of withdrawals) {
    if (withdrawal.underlyingToken !== HYPEREVM_TOKEN_ADDRESSES.WHYPE) {
      tokenSet.add(withdrawal.underlyingToken);
    }
  }

  // Fetch exchange rates and APRs for each token in parallel
  const rateCache = new Map<string, BigDecimal>();
  const aprCache = new Map<string, BigDecimal>();
  const tokenList = Array.from(tokenSet);
  const rateAprResults = await Promise.all(
    tokenList.map((token) =>
      Promise.all([
        getHypeExchangeRate(ctx, token),
        getAPR(ctx, token, DECIMALS),
      ]),
    ),
  );
  for (let i = 0; i < tokenList.length; i++) {
    rateCache.set(tokenList[i], rateAprResults[i][0]);
    aprCache.set(tokenList[i], rateAprResults[i][1]);
  }

  for (const withdrawal of withdrawals) {
    let rate: BigDecimal = BigDecimal(1);
    let apr: BigDecimal = BigDecimal(0);
    if (withdrawal.underlyingToken !== HYPEREVM_TOKEN_ADDRESSES.WHYPE) {
      rate = rateCache.get(withdrawal.underlyingToken)!;
      apr = aprCache.get(withdrawal.underlyingToken)!;
    }
    const eventData = createEventLogData(
      withdrawal,
      triggerEvent,
      hypeUsdPrice,
      now,
      rate,
      apr,
    );
    ctx.eventLogger.emit("yieldBalance", eventData);
  }
}
