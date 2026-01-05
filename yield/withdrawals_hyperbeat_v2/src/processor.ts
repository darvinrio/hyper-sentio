import { HyperbeatRedemptionProcessor } from "./types/eth/hyperbeatredemption.js";
import { getHypeExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import {
  createWithdrawal,
  createWithdrawalId,
  createZeroWithdrawal,
  logOne,
} from "./handlers.js";
import { HyperbeatRedeemRequestFilters } from "./filter.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { Withdrawal } from "./schema/schema.js";
import { config } from "./config.js";

for (const vault of config.redemptionVaults) {
  HyperbeatRedemptionProcessor.bind({
    address: vault.redemptionVault,
    network: config.network,
    startBlock: vault.startBlock,
    // startBlock: 19413720,
  })
    .onEventRedeemRequest(async (event, ctx) => {
      const token = vault.vaultToken;
      const { user, requestId, tokenOut, amountMTokenIn, feeAmount } =
        event.args;
      const hypeRate = await getHypeExchangeRate(ctx, token);
      const hypeAmount = amountMTokenIn
        .scaleDown(vault.vaultUnderlying.decimals)
        .times(hypeRate);
      const id = createWithdrawalId(
        user,
        token.symbol ?? "",
        requestId.toString()
      );
      const withdrawal = createWithdrawal(
        id,
        requestId,
        user,
        token.address,
        amountMTokenIn,
        token.symbol ?? ""
      );
      await logOne(ctx, vault, withdrawal, event.name);
      await ctx.store.upsert(withdrawal);
    }, HyperbeatRedeemRequestFilters)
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
        withdrawal_.symbol
      );
      await logOne(ctx, vault, newWithdrawal, event.name);
      await ctx.store.delete(Withdrawal, withdrawal_.id as string);
    });
}
