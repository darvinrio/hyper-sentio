import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { KHypeStakingManagerProcessor } from "./types/eth/khypestakingmanager.js";
import { Withdrawal } from "./schema/schema.js";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { BigDecimal } from "@sentio/sdk";
import { StHypeOverseerProcessor } from "./types/eth/sthypeoverseer.js";
import { BeHypeWithdrawalsManagerProcessor } from "./types/eth/behypewithdrawalsmanager.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

// CONSTANTS
const vaultType = "Withdrawal";
// const vaultName = "unstaking HYPE";
const khype = HYPER_EVM_TOKENS.KHYPE;
const wsthype = HYPER_EVM_TOKENS.WSTHYPE;
const behype = HYPER_EVM_TOKENS.BEHYPE;
const DECIMALS = 18;

// filters
const whitelistedAddresses = HYPEREVM_TRACK_VAULTS;
const kHypeWithdrawalQueuedFilters = whitelistedAddresses.map((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalQueued(null, addr),
);
const kHypeWithdrawalCancelledFilters = whitelistedAddresses.map((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalCancelled(addr),
);
const kHypeWithdrawalConfirmedFilters = whitelistedAddresses.map((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalConfirmed(addr),
);
const beHypeWithdrawalQueuedFilters = whitelistedAddresses.map((addr) =>
  BeHypeWithdrawalsManagerProcessor.filters.WithdrawalQueued(addr),
);
const beHypeWithdrawalClaimedFilters = whitelistedAddresses.map((addr) =>
  BeHypeWithdrawalsManagerProcessor.filters.WithdrawalClaimed(addr),
);
const stHypeBurnFilters = whitelistedAddresses.map((addr) =>
  StHypeOverseerProcessor.filters.Burn_(addr),
);
const stHypeRedeemFilters = whitelistedAddresses.map((addr) =>
  StHypeOverseerProcessor.filters.Redeem(addr, null, null),
);

KHypeStakingManagerProcessor.bind({
  address: "0x393D0B87Ed38fc779FD9611144aE649BA6082109",
  network: EthChainId.HYPER_EVM,
  startBlock: 7635341,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const token = khype;
    const { user, kHYPEAmount, hypeAmount, withdrawalId, feeAmount, staking } =
      event.args;
    const id = `${user}_${token.symbol?.toLowerCase()}_${withdrawalId.toString()}`;
    const withdrawal = new Withdrawal({
      id: id,
      account: user,
      vault: token.address,
      amountTarget: hypeAmount,
      symbol: token.symbol ?? "",
      // timestampTarget:
    });
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, kHypeWithdrawalQueuedFilters)
  .onEventWithdrawalCancelled(async (event, ctx) => {
    const token = khype;
    const { user, withdrawalId, totalCancelled } = event.args;
    const id = `${user}_${token.symbol?.toLowerCase()}_${withdrawalId.toString()}`;
    const withdrawal = await ctx.store.get(Withdrawal, id);
    const newWithdrawal = new Withdrawal({
      id: id,
      account: withdrawal?.account || user,
      vault: token.address,
      amountTarget: BigInt(0),
      symbol: token.symbol ?? "",
      // timestampTarget: BigInt(0),
    });
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, id);
  }, kHypeWithdrawalCancelledFilters)
  .onEventWithdrawalConfirmed(async (event, ctx) => {
    const token = khype;
    const { user, withdrawalId, amount } = event.args;
    const id = `${user}_${token.symbol?.toLowerCase()}_${withdrawalId.toString()}`;
    const withdrawal = await ctx.store.get(Withdrawal, id);
    const newWithdrawal = new Withdrawal({
      id: id,
      account: withdrawal?.account || user,
      vault: token.address,
      amountTarget: BigInt(0),
      symbol: token.symbol ?? "",
      // timestampTarget: BigInt(0),
    });
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, id);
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
    const id = `${user}_${token.symbol?.toLowerCase()}_${withdrawalId.toString()}`;
    const withdrawal = new Withdrawal({
      id: id,
      account: user,
      vault: token.address,
      amountTarget: hypeAmount,
      symbol: token.symbol ?? "",
      // timestampTarget:
    });
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, beHypeWithdrawalQueuedFilters)
  .onEventWithdrawalClaimed(async (event, ctx) => {
    const token = behype;
    const { user, withdrawalId, hypeAmount } = event.args;
    const id = `${user}_${token.symbol?.toLowerCase()}_${withdrawalId.toString()}`;
    const withdrawal = await ctx.store.get(Withdrawal, id);
    const newWithdrawal = new Withdrawal({
      id: id,
      account: withdrawal?.account || user,
      vault: token.address,
      amountTarget: BigInt(0),
      symbol: token.symbol ?? "",
      // timestampTarget: BigInt(0),
    });
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, id);
  }, beHypeWithdrawalClaimedFilters);

StHypeOverseerProcessor.bind({
  address: "0xB96f07367e69e86d6e9C3F29215885104813eeAE",
  network: EthChainId.HYPER_EVM,
  startBlock: 25412,
})
  .onEventBurn_(async (event, ctx) => {
    const token = wsthype;
    const { recipient, burnId, amount } = event.args;
    const id = `${recipient}_${token.symbol?.toLowerCase()}_${burnId.toString()}`;
    const withdrawal = new Withdrawal({
      id: id,
      account: recipient,
      vault: token.address,
      amountTarget: amount,
      symbol: token.symbol ?? "",
      // timestampTarget:
    });
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, stHypeBurnFilters)
  .onEventRedeem(async (event, ctx) => {
    const token = wsthype;
    const { user, burnId, amount } = event.args;
    const id = `${user}_${token.symbol?.toLowerCase()}_${burnId.toString()}`;
    const withdrawal = await ctx.store.get(Withdrawal, id);
    const newWithdrawal = new Withdrawal({
      id: id,
      account: withdrawal?.account || user,
      vault: token.address,
      amountTarget: BigInt(0),
      symbol: token.symbol ?? "",
      // timestampTarget: BigInt(0),
    });
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, id);
  }, stHypeRedeemFilters)
  .onTimeInterval(
    async (_, ctx) => {
      await logAll(ctx, "TimeInterval");
    },
    30, // 30 mins post back fill
    4 * 60,
  );

async function logOne(
  ctx: EthContext,
  withdrawal: Withdrawal,
  triggerEvent: string,
) {
  const hypeUsdPrice = await getHypeUsdPrice(ctx);
  const balance = withdrawal.amountTarget;
  const balanceScaled = Number(balance) / 10 ** DECIMALS;
  const usdBalance = hypeUsdPrice.times(balanceScaled);
  const now = BigInt(ctx.timestamp.getTime() / 1000);

  const protocolId = `withdrawal_${withdrawal.symbol.toLowerCase()}_999`;
  const vaultName = `unstaking ${withdrawal.symbol}`;

  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: withdrawal.vault,
    eventName: triggerEvent,
    account: withdrawal.account,
    balance: balanceScaled,
    balanceUsd: usdBalance,
    lastUpdatedAt: Number(now),
    lastApr: BigDecimal(0),
    lastRate: BigDecimal(1),
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),
    // extra stuff
    withdrawalId: withdrawal.id,
  });
}

async function logAll(ctx: EthContext, triggerEvent: string) {
  const hypeUsdPrice = await getHypeUsdPrice(ctx);
  const withdrawals = await ctx.store.list(Withdrawal);

  withdrawals.map(async (withdrawal) => {
    const balance = withdrawal.amountTarget;
    const balanceScaled = Number(balance) / 10 ** DECIMALS;
    const usdBalance = hypeUsdPrice.times(balanceScaled);
    const now = BigInt(ctx.timestamp.getTime() / 1000);

    const protocolId = `withdrawal_${withdrawal.symbol.toLowerCase()}_999`;
    const vaultName = `unstaking ${withdrawal.symbol}`;
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: vaultName,
      vaultAddress: withdrawal.vault,
      eventName: triggerEvent,
      account: withdrawal.account,
      balance: balanceScaled,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(now),
      lastApr: BigDecimal(0),
      lastRate: BigDecimal(1),
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
      // extra stuff
      withdrawalId: withdrawal.id,
    });
  });
}
