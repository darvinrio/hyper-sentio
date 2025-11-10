import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  HYPEREVM_TOKEN_ADDRESSES,
  MTOKEN_FEEDS,
} from "../../shared/constants.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";
import { getFeedAggregatorPrice } from "../../prices/utils.js";

// MIDAS vaults

interface MidasMTokenFeedConfig {
  feed: string;
  decimals: number;
  chainId?: EthChainId;
}
export class FeedAggregationStrategy implements TokenAPRStrategy {
  private readonly tokenToFeedConfig = new Map<string, MidasMTokenFeedConfig>([
    [
      HYPEREVM_TOKEN_ADDRESSES.LIQHYPE,
      {
        feed: MTOKEN_FEEDS.LIQHYPE,
        decimals: 18,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.LSTHYPE,
      {
        feed: MTOKEN_FEEDS.LSTHYPE,
        decimals: 18,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.DNPUMP,
      {
        feed: MTOKEN_FEEDS.DNPUMP,
        decimals: 18,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.DNHYPE,
      {
        feed: MTOKEN_FEEDS.DNHYPE,
        decimals: 18,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HBUSDC,
      {
        feed: MTOKEN_FEEDS.HBUSDC,
        decimals: 6,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HBUSDT,
      {
        feed: MTOKEN_FEEDS.HBUSDT,
        decimals: 6,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.RLP,
      {
        feed: MTOKEN_FEEDS.RLP,
        decimals: 6,
        chainId: EthChainId.ETHEREUM,
      },
    ],
  ]);

  canHandle(token: string): boolean {
    return this.tokenToFeedConfig.has(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const config = this.tokenToFeedConfig.get(token);
    if (!config) {
      throw new Error(`Configuration not found for token: ${token}`);
    }
    const FEED = config.feed;
    const FEED_CHAIN = config.chainId || EthChainId.HYPER_EVM;

    const now = ctx.timestamp;
    const time7DaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const blockNow = await getChainBlockAtTimestamp(ctx, FEED_CHAIN);
    const block7dayAgo = await getChainBlockAtTimestamp(
      ctx,
      FEED_CHAIN,
      time7DaysAgo,
    );

    const [rateNowRaw, rate7DaysAgoRaw] = await Promise.all([
      getFeedAggregatorPrice(ctx, FEED, FEED_CHAIN, ctx.timestamp),
      getFeedAggregatorPrice(ctx, FEED, FEED_CHAIN, time7DaysAgo).catch(() =>
        BigDecimal(1),
      ),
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
