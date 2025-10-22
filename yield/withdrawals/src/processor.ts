import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { KHypeStakingManagerProcessor } from "./types/eth/khypestakingmanager.js";
import { Withdrawal } from "./schema/schema.js";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { BigDecimal } from "@sentio/sdk";

// CONSTANTS
const protocolId = "withdrawal_khype_999";
const vaultType = "Withdrawal";
const vaultName = "unstaking HYPE";
const khype = HYPER_EVM_TOKENS.KHYPE;

KHypeStakingManagerProcessor.bind({
  address: "0x393D0B87Ed38fc779FD9611144aE649BA6082109",
  network: EthChainId.HYPER_EVM,
  startBlock: 7635341,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const { user, kHYPEAmount, hypeAmount, withdrawalId, feeAmount, staking } =
      event.args;
    const withdrawal = new Withdrawal({
      id: `${user}_${withdrawalId.toString()}`,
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
    const id = `${user}_${withdrawalId.toString()}`;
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
    const id = `${user}_${withdrawalId.toString()}`;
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

async function logOne(
  ctx: EthContext,
  withdrawal: Withdrawal,
  triggerEvent: string,
) {
  const hypeUsdPrice = await getHypeUsdPrice(ctx);
  const balance = withdrawal.amountTarget;
  const balanceScaled = Number(balance) / 10 ** khype.decimals;
  const usdBalance = hypeUsdPrice.times(balanceScaled);
  const now = BigInt(ctx.timestamp.getTime() / 1000);

  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: khype.address,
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
    const balanceScaled = Number(balance) / 10 ** khype.decimals;
    const usdBalance = hypeUsdPrice.times(balanceScaled);
    const now = BigInt(ctx.timestamp.getTime() / 1000);

    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: vaultName,
      vaultAddress: khype.address,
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
