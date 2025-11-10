import { EthChainId } from "@sentio/sdk/eth";
import { KHypeStakingManagerProcessor } from "./types/eth/khypestakingmanager.js";
import { StHypeOverseerProcessor } from "./types/eth/sthypeoverseer.js";
import { BeHypeWithdrawalsManagerProcessor } from "./types/eth/behypewithdrawalsmanager.js";
import { MHypeWithdrawalsManagerProcessor } from "./types/eth/mhypewithdrawalsmanager.js";
import { HyperbeatRedemptionProcessor } from "./types/eth/hyperbeatredemption.js";
import {
  beHypeWithdrawalClaimedFilters,
  beHypeWithdrawalQueuedFilters,
  kHypeWithdrawalCancelledFilters,
  kHypeWithdrawalConfirmedFilters,
  kHypeWithdrawalQueuedFilters,
  liqHypeRedeemRequestFilters,
  mHypeWithdrawalClaimedFilters,
  mHypeWithdrawalQueuedFilters,
  stHypeBurnFilters,
  stHypeRedeemFilters,
} from "./filters.js";
import {
  behype,
  DECIMALS,
  khype,
  liqhype,
  mhype,
  wsthype,
} from "./constants.js";
import {
  createWithdrawal,
  createWithdrawalId,
  handleWithdrawalCompletion,
  logAll,
  logOne,
} from "./handlers.js";
import { Withdrawal } from "./schema/schema.js";
import { getHypeExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";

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
      withdrawalId,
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
      withdrawalId,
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
      withdrawalId,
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
      withdrawalId,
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
      withdrawalId,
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
      burnId,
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
      burnId,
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
      requestId,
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
      requestId,
      owner,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  }, mHypeWithdrawalClaimedFilters);

HyperbeatRedemptionProcessor.bind({
  address: "0x558806a80b42cAB4ED75c74bfB178EDc9087AA32",
  network: EthChainId.HYPER_EVM,
  startBlock: 8727102,
})
  .onEventRedeemRequest(async (event, ctx) => {
    const token = liqhype;
    const { user, requestId, tokenOut, amountMTokenIn, feeAmount } = event.args;
    const hypeRate = await getHypeExchangeRate(ctx, token);
    const hypeAmount = amountMTokenIn.scaleDown(DECIMALS).times(hypeRate);
    const id = createWithdrawalId(
      user,
      token.symbol ?? "",
      requestId.toString(),
    );
    const withdrawal = createWithdrawal(
      id,
      requestId,
      user,
      token.address,
      amountMTokenIn,
      token.symbol ?? "",
    );
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, liqHypeRedeemRequestFilters)
  .onEventSafeApproveRequest(async (event, ctx) => {
    const token = liqhype;
    const { newMTokenRate, requestId } = event.args;
    const withdrawal = await ctx.store.list(Withdrawal, [
      { field: "symbol", op: "=", value: token.symbol ?? "" },
      { field: "requestId", op: "=", value: requestId },
    ]);

    if (withdrawal.length === 0) {
      return;
    }
    await logOne(ctx, withdrawal[0], event.name);
    await ctx.store.delete(Withdrawal, withdrawal[0].id as string);
  });
