import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { KHypeStakingManagerProcessor } from "./types/eth/khypestakingmanager.js";
import { Withdrawal } from "./schema/schema.js";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { BigDecimal } from "@sentio/sdk";
import { StHypeOverseerProcessor } from "./types/eth/sthypeoverseer.js";
import { BeHypeWithdrawalsManagerProcessor } from "./types/eth/behypewithdrawalsmanager.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { MHypeWithdrawalsManagerProcessor } from "./types/eth/mhypewithdrawalsmanager.js";

// CONSTANTS
const vaultType = "Withdrawal";
const khype = HYPER_EVM_TOKENS.KHYPE;
const wsthype = HYPER_EVM_TOKENS.WSTHYPE;
const behype = HYPER_EVM_TOKENS.BEHYPE;
const mhype = HYPER_EVM_TOKENS.MHYPE;
const DECIMALS = 18;

// Helper function to create filters
const whitelistedAddresses = HYPEREVM_TRACK_VAULTS;
function createFilters<T>(filterFactory: (addr: string) => T): T[] {
  return whitelistedAddresses.map(filterFactory);
}

const kHypeWithdrawalQueuedFilters = createFilters((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalQueued(null, addr),
);
const kHypeWithdrawalCancelledFilters = createFilters((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalCancelled(addr),
);
const kHypeWithdrawalConfirmedFilters = createFilters((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalConfirmed(addr),
);
const beHypeWithdrawalQueuedFilters = createFilters((addr) =>
  BeHypeWithdrawalsManagerProcessor.filters.WithdrawalQueued(addr),
);
const beHypeWithdrawalClaimedFilters = createFilters((addr) =>
  BeHypeWithdrawalsManagerProcessor.filters.WithdrawalClaimed(addr),
);
const stHypeBurnFilters = createFilters((addr) =>
  StHypeOverseerProcessor.filters.Burn_(addr),
);
const stHypeRedeemFilters = createFilters((addr) =>
  StHypeOverseerProcessor.filters.Redeem(addr, null, null),
);
const mHypeWithdrawalQueuedFilters = createFilters((addr) =>
  MHypeWithdrawalsManagerProcessor.filters.WithdrawalQueued(addr),
);
const mHypeWithdrawalClaimedFilters = createFilters((addr) =>
  MHypeWithdrawalsManagerProcessor.filters.WithdrawalClaimed(addr),
);

// Helper function to create withdrawal ID
function createWithdrawalId(user: string, symbol: string, id: string): string {
  return `${user}_${symbol.toLowerCase()}_${id}`;
}

// Helper function to create withdrawal object
function createWithdrawal(
  id: string,
  user: string,
  tokenAddress: string,
  amount: bigint,
  symbol: string,
): Withdrawal {
  return new Withdrawal({
    id,
    account: user,
    vault: tokenAddress,
    amountTarget: amount,
    symbol,
  });
}

// Helper function to create zero withdrawal for deletion
function createZeroWithdrawal(
  id: string,
  user: string,
  tokenAddress: string,
  symbol: string,
  existingWithdrawal?: Withdrawal | null,
): Withdrawal {
  return new Withdrawal({
    id,
    account: existingWithdrawal?.account || user,
    vault: tokenAddress,
    amountTarget: BigInt(0),
    symbol,
  });
}

// Helper function to handle withdrawal completion (cancellation/confirmation/claim)
async function handleWithdrawalCompletion(
  ctx: EthContext,
  id: string,
  user: string,
  tokenAddress: string,
  symbol: string,
  eventName: string,
): Promise<void> {
  const existingWithdrawal = await ctx.store.get(Withdrawal, id);
  const newWithdrawal = createZeroWithdrawal(
    id,
    user,
    tokenAddress,
    symbol,
    existingWithdrawal,
  );
  await logOne(ctx, newWithdrawal, eventName);
  await ctx.store.delete(Withdrawal, id);
}

KHypeStakingManagerProcessor.bind({
  address: "0x393D0B87Ed38fc779FD9611144aE649BA6082109",
  network: EthChainId.HYPER_EVM,
  startBlock: 7635341,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const token = khype;
    const { user, kHYPEAmount, hypeAmount, withdrawalId, feeAmount, staking } =
      event.args;
    const id = createWithdrawalId(
      user,
      token.symbol ?? "",
      withdrawalId.toString(),
    );
    const withdrawal = createWithdrawal(
      id,
      user,
      token.address,
      hypeAmount,
      token.symbol ?? "",
    );
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, kHypeWithdrawalQueuedFilters)
  .onEventWithdrawalCancelled(async (event, ctx) => {
    const token = khype;
    const { user, withdrawalId, totalCancelled } = event.args;
    const id = createWithdrawalId(
      user,
      token.symbol ?? "",
      withdrawalId.toString(),
    );
    await handleWithdrawalCompletion(
      ctx,
      id,
      user,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  }, kHypeWithdrawalCancelledFilters)
  .onEventWithdrawalConfirmed(async (event, ctx) => {
    const token = khype;
    const { user, withdrawalId, amount } = event.args;
    const id = createWithdrawalId(
      user,
      token.symbol ?? "",
      withdrawalId.toString(),
    );
    await handleWithdrawalCompletion(
      ctx,
      id,
      user,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  }, kHypeWithdrawalConfirmedFilters);

BeHypeWithdrawalsManagerProcessor.bind({
  address: "0x9d0B0877b9f2204CF414Ca7862E4f03506822538",
  network: EthChainId.HYPER_EVM,
  startBlock: 12965314,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const token = behype;
    const { user, beHypeAmount, hypeAmount, withdrawalId, queueIndex } =
      event.args;
    const id = createWithdrawalId(
      user,
      token.symbol ?? "",
      withdrawalId.toString(),
    );
    const withdrawal = createWithdrawal(
      id,
      user,
      token.address,
      hypeAmount,
      token.symbol ?? "",
    );
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, beHypeWithdrawalQueuedFilters)
  .onEventWithdrawalClaimed(async (event, ctx) => {
    const token = behype;
    const { user, withdrawalId, hypeAmount } = event.args;
    const id = createWithdrawalId(
      user,
      token.symbol ?? "",
      withdrawalId.toString(),
    );
    await handleWithdrawalCompletion(
      ctx,
      id,
      user,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  }, beHypeWithdrawalClaimedFilters);

StHypeOverseerProcessor.bind({
  address: "0xB96f07367e69e86d6e9C3F29215885104813eeAE",
  network: EthChainId.HYPER_EVM,
  startBlock: 25412,
})
  .onEventBurn_(async (event, ctx) => {
    const token = wsthype;
    const { recipient, burnId, amount } = event.args;
    const id = createWithdrawalId(
      recipient,
      token.symbol ?? "",
      burnId.toString(),
    );
    const withdrawal = createWithdrawal(
      id,
      recipient,
      token.address,
      amount,
      token.symbol ?? "",
    );
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, stHypeBurnFilters)
  .onEventRedeem(async (event, ctx) => {
    const token = wsthype;
    const { user, burnId, amount } = event.args;
    const id = createWithdrawalId(user, token.symbol ?? "", burnId.toString());
    await handleWithdrawalCompletion(
      ctx,
      id,
      user,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  }, stHypeRedeemFilters)
  .onTimeInterval(
    async (_, ctx) => {
      await logAll(ctx, "TimeInterval");
    },
    30, // 30 mins post back fill
    4 * 60,
  );

MHypeWithdrawalsManagerProcessor.bind({
  address: "0xdc57890aA92fcdb6df03edf77dde5ec6307cE80A",
  network: EthChainId.HYPER_EVM,
  startBlock: 457571,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const token = mhype;
    const {
      owner,
      mHYPEAmount,
      hyperpieAmount,
      requestId,
      availableToWithdraw,
      queued,
    } = event.args;
    const id = createWithdrawalId(
      owner,
      token.symbol ?? "",
      requestId.toString(),
    );
    const withdrawal = createWithdrawal(
      id,
      owner,
      token.address,
      hyperpieAmount,
      token.symbol ?? "",
    );
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, mHypeWithdrawalQueuedFilters)
  .onEventWithdrawalClaimed(async (event, ctx) => {
    const token = mhype;
    const { owner, requestId, hyperpieAmount } = event.args;
    const id = createWithdrawalId(
      owner,
      token.symbol ?? "",
      requestId.toString(),
    );
    await handleWithdrawalCompletion(
      ctx,
      id,
      owner,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  }, mHypeWithdrawalClaimedFilters);

// Helper function to create event log data
function createEventLogData(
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

async function logOne(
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

async function logAll(ctx: EthContext, triggerEvent: string) {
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
