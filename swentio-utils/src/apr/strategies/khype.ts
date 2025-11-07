import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";
import { getKHypeStakingAccountantContract } from "../../types/eth/khypestakingaccountant.js";

export class KHypeStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.KHYPE];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const kHYPE_START_BLOCK = 7635524;
    if (ctx.blockNumber <= kHYPE_START_BLOCK) {
      return BigDecimal(0);
    }
    const RATE_START_BLOCK = 6638451;
    const now = ctx.timestamp;
    const time7DaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const blockNow = await getChainBlockAtTimestamp(ctx, EthChainId.HYPER_EVM);
    const block7dayAgo = await getChainBlockAtTimestamp(
      ctx,
      EthChainId.HYPER_EVM,
      time7DaysAgo,
      RATE_START_BLOCK,
    );

    const STAKING_ACCOUNTANT = "0x9209648Ec9D448EF57116B73A2f081835643dc7A";
    const stakingAccountant = getKHypeStakingAccountantContract(
      EthChainId.HYPER_EVM,
      STAKING_ACCOUNTANT,
    );

    const [khypeRateNow, khypeRate7DaysAgo] = await Promise.all([
      stakingAccountant.kHYPEToHYPE(10n ** 18n, {
        blockTag: blockNow,
      }),
      stakingAccountant
        .kHYPEToHYPE(10n ** 18n, {
          blockTag: block7dayAgo - 1,
        })
        .catch(() => 10n ** 18n),
    ]);

    const rateNow = khypeRateNow.scaleDown(18);
    const rate7DaysAgo = khypeRate7DaysAgo.scaleDown(18);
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
