import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { TokenAPRStrategy } from "../types.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { getERC4626Price } from "../../prices/utils.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";

export class ERC4626Strategy implements TokenAPRStrategy {
  private readonly tokenConfig = new Map([
    // Simple tokens with single rate provider
    [
      HYPEREVM_TOKEN_ADDRESSES.THBILL,
      {
        vault: MAINNET_TOKEN_ADDRESSES.THBILL,
        chainId: EthChainId.ETHEREUM,
        decimals: 6n,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HAHYPE,
      {
        vault: HYPEREVM_TOKEN_ADDRESSES.HAHYPE,
        chainId: EthChainId.HYPER_EVM,
        decimals: 18n,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HLP0,
      {
        vault: HYPEREVM_TOKEN_ADDRESSES.HAHYPE,
        chainId: EthChainId.ARBITRUM,
        decimals: 6n,
      },
    ],
  ]);

  canHandle(token: string): boolean {
    return this.tokenConfig.has(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const config = this.tokenConfig.get(token);
    if (!config) {
      throw new Error(`Configuration not found for token: ${token}`);
    }

    const now = ctx.timestamp;
    const time7DaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const blockNow = await getChainBlockAtTimestamp(ctx, ctx.chainId);
    const block7dayAgo = await getChainBlockAtTimestamp(
      ctx,
      ctx.chainId,
      time7DaysAgo,
    );

    const [rateNowRaw, rate7DaysAgoRaw] = await Promise.all([
      getERC4626Price(
        ctx,
        config.vault,
        config.chainId,
        ctx.timestamp,
        config.decimals,
      ),
      getERC4626Price(
        ctx,
        config.vault,
        config.chainId,
        time7DaysAgo,
        config.decimals,
      ).catch(() => BigDecimal(1)),
    ]);

    const rateNow = rateNowRaw;
    const rate7DaysAgo = rate7DaysAgoRaw;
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
