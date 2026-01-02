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
  vkhypeWithdrawCancelledFilters,
  vkhypeWithdrawRequestFilters,
  vkhypWithdrawSolvedFilters,
  whitelistedAddresses,
} from "./filters.js";
import {
  DECIMALS,
  BEHYPE_WITHDRAWALS_MANAGER,
  KHYPE_STAKING_MANAGER,
  KHYPE_STEX_WITHDRAW_MODULE,
  LIQHYPE_HYPERBEAT_REDEMPTION,
  MHYPE_WITHDRAWALS_MANAGER,
  STHYPE_OVERSEER,
  STHYPE_STEX_WITHDRAW_MODULE,
  VKHYPE_BORING_ONCHAIN_QUEUE,
  HBHYPE_TOKENIZED_ACCOUNT,
} from "./constants.js";
import {
  createWithdrawal,
  createWithdrawalId,
  createZeroWithdrawal,
  handleWithdrawalCompletion,
  logAll,
  logOne,
} from "./handlers.js";
import { Withdrawal } from "./schema/schema.js";
import { getHypeExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { StexWithdrawModuleProcessor } from "./types/eth/stexwithdrawmodule.js";
import { BoringOnchainQueueProcessor } from "./types/eth/boringonchainqueue.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { HbHypeTokenizedAccountProcessor } from "./types/eth/hbhypetokenizedaccount.js";

KHypeStakingManagerProcessor.bind({
  address: KHYPE_STAKING_MANAGER,
  network: EthChainId.HYPER_EVM,
  startBlock: 7635341,
  // startBlock: 19413720,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.KHYPE;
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
    const token = HYPER_EVM_TOKENS.KHYPE;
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
    const token = HYPER_EVM_TOKENS.KHYPE;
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
  address: BEHYPE_WITHDRAWALS_MANAGER,
  network: EthChainId.HYPER_EVM,
  startBlock: 12965314,
  // startBlock: 19413720,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.BEHYPE;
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
    const token = HYPER_EVM_TOKENS.BEHYPE;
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
  address: STHYPE_OVERSEER,
  network: EthChainId.HYPER_EVM,
  startBlock: 25412,
  endBlock: 4349358,
  // startBlock: 19413720,
}).onCallRedeem(async (call, ctx) => {
  const token = HYPER_EVM_TOKENS.WSTHYPE;
  const burnId = call.args.burnId;
  const existingWithdrawal = await ctx.store.list(Withdrawal, [
    { field: "requestId", op: "=", value: burnId },
  ]);
  if (existingWithdrawal.length === 0) {
    return;
  }
  await handleWithdrawalCompletion(
    ctx,
    existingWithdrawal[0].id as string,
    burnId,
    existingWithdrawal[0].account,
    token.address,
    token.symbol ?? "",
    call.name,
  );
});

StHypeOverseerProcessor.bind({
  address: STHYPE_OVERSEER,
  network: EthChainId.HYPER_EVM,
  startBlock: 25412,
  // startBlock: 19413720,
})
  .onEventBurn_(async (event, ctx) => {
    if (event.args.burnId <= 19388) {
      // we know that wsthype redeems instantly before these ids
      return;
    }
    const token = HYPER_EVM_TOKENS.WSTHYPE;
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
    const token = HYPER_EVM_TOKENS.WSTHYPE;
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
  address: MHYPE_WITHDRAWALS_MANAGER,
  network: EthChainId.HYPER_EVM,
  startBlock: 457571,
  // startBlock: 19413720,
})
  .onEventWithdrawalQueued(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.MHYPE;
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
    const token = HYPER_EVM_TOKENS.MHYPE;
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
  address: LIQHYPE_HYPERBEAT_REDEMPTION,
  network: EthChainId.HYPER_EVM,
  startBlock: 8727102,
  // startBlock: 19413720,
})
  .onEventRedeemRequest(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.LIQHYPE;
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
    const token = HYPER_EVM_TOKENS.LIQHYPE;
    const { newMTokenRate, requestId } = event.args;
    const withdrawal = await ctx.store.list(Withdrawal, [
      { field: "symbol", op: "=", value: token.symbol ?? "" },
      { field: "requestId", op: "=", value: requestId },
    ]);

    if (withdrawal.length === 0) {
      return;
    }
    const withdrawal_ = withdrawal[0];
    const newWithdrawal = createZeroWithdrawal(
      withdrawal_.id as string,
      withdrawal_.requestId,
      withdrawal_.account,
      withdrawal_.vault,
      withdrawal_.symbol,
    );
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, withdrawal_.id as string);
  });

// sthype first
StexWithdrawModuleProcessor.bind({
  address: STHYPE_STEX_WITHDRAW_MODULE,
  network: EthChainId.HYPER_EVM,
  startBlock: 2258106,
  // startBlock: 19413720,
})
  .onEventLPWithdrawalRequestCreated(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.WSTHYPE;
    const { id, amountToken1, recipient } = event.args;
    if (!whitelistedAddresses.includes(recipient)) {
      return;
    }
    const wId = createWithdrawalId(
      recipient,
      (token.symbol ?? "") + "Val",
      id.toString(),
    );
    const withdrawal = createWithdrawal(
      wId.toString(),
      id,
      recipient,
      token.address,
      amountToken1,
      (token.symbol ?? "") + "Val",
    );
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  })
  .onEventLPWithdrawalRequestClaimed(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.WSTHYPE;
    const { id } = event.args;
    const withdrawal = await ctx.store.list(Withdrawal, [
      { field: "symbol", op: "=", value: (token.symbol ?? "") + "Val" },
      { field: "requestId", op: "=", value: id },
    ]);

    if (withdrawal.length === 0) {
      return;
    }
    const withdrawal_ = withdrawal[0];
    const newWithdrawal = createZeroWithdrawal(
      withdrawal_.id as string,
      withdrawal_.requestId,
      withdrawal_.account,
      withdrawal_.vault,
      withdrawal_.symbol,
    );
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, withdrawal_.id as string);
  });

// khype first
StexWithdrawModuleProcessor.bind({
  address: KHYPE_STEX_WITHDRAW_MODULE,
  network: EthChainId.HYPER_EVM,
  startBlock: 2258106,
  // startBlock: 19413720,
})
  .onEventLPWithdrawalRequestCreated(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.KHYPE;
    const { id, amountToken1, recipient } = event.args;
    if (!whitelistedAddresses.includes(recipient)) {
      return;
    }
    const wId = createWithdrawalId(
      recipient,
      (token.symbol ?? "") + "Val",
      id.toString(),
    );
    const withdrawal = createWithdrawal(
      wId.toString(),
      id,
      recipient,
      token.address,
      amountToken1,
      (token.symbol ?? "") + "Val",
    );
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  })
  .onEventLPWithdrawalRequestClaimed(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.KHYPE;
    const { id } = event.args;
    const withdrawal = await ctx.store.list(Withdrawal, [
      { field: "symbol", op: "=", value: (token.symbol ?? "") + "Val" },
      { field: "requestId", op: "=", value: id },
    ]);

    if (withdrawal.length === 0) {
      return;
    }
    const withdrawal_ = withdrawal[0];
    const newWithdrawal = createZeroWithdrawal(
      withdrawal_.id as string,
      withdrawal_.requestId,
      withdrawal_.account,
      withdrawal_.vault,
      withdrawal_.symbol,
    );
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.delete(Withdrawal, withdrawal_.id as string);
  });

BoringOnchainQueueProcessor.bind({
  address: VKHYPE_BORING_ONCHAIN_QUEUE,
  network: EthChainId.HYPER_EVM,
  startBlock: 8152399,
})
  .onEventOnChainWithdrawRequested(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.VKHYPE;
    const {
      requestId,
      user,
      assetOut,
      amountOfAssets,
      amountOfShares,
      creationTime,
      secondsToDeadline,
      secondsToMaturity,
      nonce,
    } = event.args;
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
      amountOfAssets,
      token.symbol ?? "",
      HYPEREVM_TOKEN_ADDRESSES.KHYPE,
    );
    await logOne(ctx, withdrawal, event.name);
    await ctx.store.upsert(withdrawal);
  }, vkhypeWithdrawRequestFilters)
  .onEventOnChainWithdrawCancelled(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.VKHYPE;
    const { requestId, user, timestamp } = event.args;
    const id = createWithdrawalId(
      user,
      token.symbol ?? "",
      requestId.toString(),
    );
    await handleWithdrawalCompletion(
      ctx,
      id,
      requestId,
      user,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  }, vkhypeWithdrawCancelledFilters)
  .onEventOnChainWithdrawSolved(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.VKHYPE;
    const { requestId, user, timestamp } = event.args;
    const id = createWithdrawalId(
      user,
      token.symbol ?? "",
      requestId.toString(),
    );
    await handleWithdrawalCompletion(
      ctx,
      id,
      requestId,
      user,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  }, vkhypWithdrawSolvedFilters);

// hbHYPE
HbHypeTokenizedAccountProcessor.bind({
  address: HBHYPE_TOKENIZED_ACCOUNT,
  network: EthChainId.HYPER_EVM,
  startBlock: 2027830,
})
  .onEventWithdrawalRequested(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.HBHYPE;
    const { receiverAddr, assets } = event.args;
    if (!whitelistedAddresses.includes(receiverAddr)) {
      return;
    }

    const unixTimeInSeconds: bigint = BigInt(ctx.timestamp.getTime()) / 1000n;
    const id = createWithdrawalId(receiverAddr, token.symbol ?? "", "");
    const uniqueRequestId = `${id}_${unixTimeInSeconds}`;

    // tokenized accounts append withdrawals
    const existingWithdrawal = await ctx.store.get(Withdrawal, id);
    const existingWithdrawalAmount = existingWithdrawal?.amountTarget ?? 0n;
    const newWithdrawalAmount = existingWithdrawalAmount + assets;
    const newWithdrawal = createWithdrawal(
      id,
      uniqueRequestId,
      receiverAddr,
      token.address,
      newWithdrawalAmount,
      token.symbol ?? "",
    );
    await logOne(ctx, newWithdrawal, event.name);
    await ctx.store.upsert(newWithdrawal);
  })
  .onEventWithdrawalProcessed(async (event, ctx) => {
    const token = HYPER_EVM_TOKENS.HBHYPE;
    const { receiverAddr, assetsAmount, requestedOn } = event.args;
    if (!whitelistedAddresses.includes(receiverAddr)) {
      return;
    }
    const id = createWithdrawalId(receiverAddr, token.symbol ?? "", "");
    const uniqueRequestId = `${id}_${requestedOn}`;
    await handleWithdrawalCompletion(
      ctx,
      id,
      uniqueRequestId,
      receiverAddr,
      token.address,
      token.symbol ?? "",
      event.name,
    );
  });
