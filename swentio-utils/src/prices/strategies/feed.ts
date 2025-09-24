import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import {
  getBtcEthPrice,
  getBtcUsdPrice,
  getEthUsdPrice,
  getHypeUsdPrice,
} from "../helpers.js";
import { getFeedAggregatorPrice } from "../utils.js";

interface FeedMapping {
  oracle: string; // Feed oracle contract address
  denom: "USD" | "ETH" | "BTC" | "HYPE"; // What value is returned as
  chainId?: EthChainId; // Optional, defaults to Ethereum
}

// MIDAS vaults
export class FeedAggregatorStrategy implements TokenOracleStrategy {
  name = () => {
    return "FeedAggregator";
  };
  private readonly tokenToFeed = new Map<string, FeedMapping>([
    [
      HYPEREVM_TOKEN_ADDRESSES.LIQHYPE,
      {
        oracle: "0x1CeaB703956e24b18a0AF6b272E0bF3F499aCa0F",
        denom: "HYPE",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
  ]);

  canHandle(token: string): boolean {
    return this.tokenToFeed.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      oracle,
      denom,
      chainId = ctx.chainId,
    } = this.tokenToFeed.get(token)!;
    const price = await getFeedAggregatorPrice(ctx, oracle, chainId);

    if (denom === "ETH") return price;
    if (denom === "USD") {
      // Convert USD to ETH
      const ethUsd = await getEthUsdPrice(ctx);
      return price.div(ethUsd);
    }
    if (denom === "BTC") {
      const btcEth = await getBtcEthPrice(ctx);
      return price.div(btcEth);
    }
    throw new Error(`Unsupported Feed denom: ${denom}`);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      oracle,
      denom,
      chainId = ctx.chainId,
    } = this.tokenToFeed.get(token)!;
    const price = await getFeedAggregatorPrice(ctx, oracle, chainId);

    if (denom === "USD") return price;
    if (denom === "ETH") {
      const ethUsd = await getEthUsdPrice(ctx);
      return price.multipliedBy(ethUsd);
    }
    if (denom === "BTC") {
      const btcUsd = await getBtcUsdPrice(ctx);
      return price.multipliedBy(btcUsd);
    }
    if (denom === "HYPE") {
      const hypeUsd = await getHypeUsdPrice(ctx);
      return price.multipliedBy(hypeUsd);
    }
    throw new Error(`Unsupported Feed denom: ${denom}`);
  }
}
