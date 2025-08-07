import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";
import { getUpshiftTokenizedAccountContract } from "../../types/eth/upshifttokenizedaccount.js";

export class UpshiftRedeemStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.HBHYPE];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const START_BLOCK = 2027830;
    const CALC_START_BLOCK = 1027830;
    const now = ctx.timestamp;
    if (ctx.blockNumber <= START_BLOCK) {
      return BigDecimal(1);
    }
    const time7DaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const blockNow = await getChainBlockAtTimestamp(ctx, EthChainId.HYPER_EVM);
    const block7dayAgo = await getChainBlockAtTimestamp(
      ctx,
      EthChainId.HYPER_EVM,
      time7DaysAgo,
      CALC_START_BLOCK,
    );

    const tokenizedAccount = getUpshiftTokenizedAccountContract(
      EthChainId.HYPER_EVM,
      token,
    );

    const [rateNowRaw, rate7DaysAgoRaw] = await Promise.all([
      tokenizedAccount.previewRedeem(10n ** 18n, {
        blockTag: blockNow,
      }),
      tokenizedAccount
        .previewRedeem(10n ** 18n, {
          blockTag: block7dayAgo - 1,
        })
        .catch(() => 10n ** 18n),
    ]);

    const rateNow = rateNowRaw.scaleDown(18);
    const rate7DaysAgo = rate7DaysAgoRaw.scaleDown(18);
    const rateDiv = rateNow.div(rate7DaysAgo);
    const rateDiff = rateDiv.minus(1);

    const timeDiff = (now.getTime() - time7DaysAgo.getTime()) / 1000;
    if (timeDiff === 0) {
      ctx.eventLogger.emit("aprError", {
        severity: LogLevel.WARNING,
        error: "timeDiff is 0",
        metadata: JSON.stringify({
          rateNow,
          rate7DaysAgo,
          blockNow,
          block7dayAgo,
        }),
      });
      return BigDecimal(0);
    }

    const apr = rateDiff
      .times(365)
      .times(100)
      .div(timeDiff / (60 * 60 * 24));

    return apr;
  }
}
