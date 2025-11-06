import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { KHypeStakingManagerProcessor } from "./types/eth/khypestakingmanager.js";
import { Withdrawal } from "./schema/schema.js";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { BigDecimal } from "@sentio/sdk";
import { StHypeOverseerProcessor } from "./types/eth/sthypeoverseer.js";

// CONSTANTS
const vaultType = "Withdrawal";
// const vaultName = "unstaking HYPE";
const khype = HYPER_EVM_TOKENS.KHYPE;
const wsthype = HYPER_EVM_TOKENS.WSTHYPE;
const DECIMALS = 18;

KHypeStakingManagerProcessor.bind({
  address: "0x393D0B87Ed38fc779FD9611144aE649BA6082109",
  network: EthChainId.HYPER_EVM,
  startBlock: 7635341,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const { user, kHYPEAmount, hypeAmount, withdrawalId, feeAmount, staking } =
      event.args;
    const id = `${user}_${wsthype.symbol?.toLowerCase()}_${withdrawalId.toString()}`;
    const withdrawal = new Withdrawal({
      id: id,
      account: user,
      vault: khype.address,
      amountTarget: hypeAmount,
      // timestampTarget:
    });
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  })
  .onEventWithdrawalCancelled(async (event, ctx) => {
    const { user, withdrawalId, totalCancelled } = event.args;
    const id = `${user}_${wsthype.symbol?.toLowerCase()}_${withdrawalId.toString()}`;
    const withdrawal = await ctx.store.get(Withdrawal, id);
    const newWithdrawal = new Withdrawal({
      id: id,
      account: withdrawal?.account || user,
      vault: khype.address,
      amountTarget: BigInt(0),
      // timestampTarget: BigInt(0),
    });
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, id);
  })
  .onEventWithdrawalConfirmed(async (event, ctx) => {
    const { user, withdrawalId, amount } = event.args;
    const id = `${user}_${wsthype.symbol?.toLowerCase()}_${withdrawalId.toString()}`;
    const withdrawal = await ctx.store.get(Withdrawal, id);
    const newWithdrawal = new Withdrawal({
      id: id,
      account: withdrawal?.account || user,
      vault: khype.address,
      amountTarget: BigInt(0),
      // timestampTarget: BigInt(0),
    });
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, id);
  })
  .onTimeInterval(
    async (_, ctx) => {
      await logAll(ctx, "TimeInterval");
    },
    30, // 30 mins post back fill
    4 * 60,
  );

StHypeOverseerProcessor.bind({
  address: "0xB96f07367e69e86d6e9C3F29215885104813eeAE",
  network: EthChainId.HYPER_EVM,
  // startBlock: 25412,
})
  .onEventBurn(async (event, ctx) => {
    const { recipient, burnId, amount } = event.args;
    const id = `${recipient}_${wsthype.symbol?.toLowerCase()}_${burnId.toString()}`;
    const withdrawal = new Withdrawal({
      id: id,
      account: recipient,
      vault: wsthype.address,
      amountTarget: amount,
      // timestampTarget:
    });
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  })
  .onEventRedeem(async (event, ctx) => {
    const { recipient, burnId, shares } = event.args;
    const id = `${recipient}_${wsthype.symbol?.toLowerCase()}_${burnId.toString()}`;
    const withdrawal = await ctx.store.get(Withdrawal, id);
    const newWithdrawal = new Withdrawal({
      id: id,
      account: recipient,
      vault: wsthype.address,
      amountTarget: BigInt(0),
      // timestampTarget: BigInt(0),
    });
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, id);
  });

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

  let protocolId = "";
  let vaultName = "";
  if (withdrawal.vault === khype.address) {
    protocolId = "withdrawal_khype_999";
    vaultName = "unstaking kHYPE";
  } else {
    protocolId = "withdrawal_wsthype_999";
    vaultName = "unstaking wstHYPE";
  }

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

    let protocolId = "";
    let vaultName = "";
    if (withdrawal.vault === khype.address) {
      protocolId = "withdrawal_khype_999";
      vaultName = "unstaking kHYPE";
    } else {
      protocolId = "withdrawal_wsthype_999";
      vaultName = "unstaking wstHYPE";
    }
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
