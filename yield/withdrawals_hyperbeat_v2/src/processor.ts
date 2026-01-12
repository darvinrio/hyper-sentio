import {
  createWithdrawal,
  createWithdrawalId,
  createZeroWithdrawal,
  logAll,
  logOne,
} from "./handlers.js";
import { Withdrawal } from "./schema/schema.js";
import { config } from "./config.js";
import { HyperbeatWithdrawalQueueProcessor } from "./types/eth/hyperbeatwithdrawalqueue.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

for (const vault of config.redemptionVaults) {
  HyperbeatWithdrawalQueueProcessor.bind({
    address: vault.redemptionVault,
    network: config.network,
    startBlock: vault.startBlock,
    // startBlock: 19413720,
  })
    .onEventWithdrawalRequestCreated(async (event, ctx) => {
      const token = vault.vaultToken;
      const {
        withdrawalRequestId,
        nonce,
        initiator,
        user,
        amount,
        createdAt,
        exchangeRate,
        baseAssetAmount,
        minAssetOut,
        deadline,
      } = event.args;
      if (!HYPEREVM_TRACK_VAULTS.includes(user)) {
        return;
      }
      const adjAmount = baseAssetAmount.scaleDown(
        vault.vaultUnderlying.decimals
      );
      const id = createWithdrawalId(
        user,
        token.symbol ?? "",
        withdrawalRequestId.toString()
      );
      const withdrawal = createWithdrawal(
        id,
        withdrawalRequestId,
        user,
        token.address,
        adjAmount,
        token.symbol ?? ""
      );
      await logOne(ctx, vault, withdrawal, event.name);
      await ctx.store.upsert(withdrawal);
    })
    .onEventWithdrawalRequestProcessed(async (event, ctx) => {
      const token = vault.vaultToken;
      const {
        withdrawalRequestId,
        user,
        amount,
        baseAssetAmount,
        exchangeRate,
      } = event.args;
      const withdrawal = await ctx.store.list(Withdrawal, [
        { field: "symbol", op: "=", value: token.symbol ?? "" },
        { field: "requestId", op: "=", value: withdrawalRequestId },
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
        withdrawal_.symbol
      );
      await logOne(ctx, vault, newWithdrawal, event.name);
      await ctx.store.delete(Withdrawal, withdrawal_.id as string);
    })
    .onTimeInterval(async (_, ctx) => {
      await logAll(ctx, vault, "TimeInterval");
    }, 4 * 60);
}
