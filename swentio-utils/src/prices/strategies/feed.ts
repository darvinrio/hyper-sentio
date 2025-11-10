import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import {
  HYPEREVM_TOKEN_ADDRESSES,
  MTOKEN_FEEDS,
} from "../../shared/constants.js";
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
        oracle: MTOKEN_FEEDS.LIQHYPE,
        denom: "HYPE",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.LSTHYPE,
      {
        oracle: MTOKEN_FEEDS.LSTHYPE,
        denom: "HYPE",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.DNPUMP,
      {
        oracle: MTOKEN_FEEDS.DNPUMP,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.DNHYPE,
      {
        oracle: MTOKEN_FEEDS.DNHYPE,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HBUSDC,
      {
        oracle: MTOKEN_FEEDS.HBUSDC,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HBUSDT,
      {
        oracle: MTOKEN_FEEDS.HBUSDT,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.RLP,
      {
        oracle: MTOKEN_FEEDS.RLP,
        denom: "USD",
        chainId: EthChainId.ETHEREUM,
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

  async getHypeExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      oracle,
      denom,
      chainId = ctx.chainId,
    } = this.tokenToFeed.get(token)!;
    const price = await getFeedAggregatorPrice(ctx, oracle, chainId);

    if (denom === "USD") {
      const hypeUsd = await getHypeUsdPrice(ctx);
      return price.div(hypeUsd);
    }
    if (denom === "HYPE") return price;
    throw new Error(`Unsupported Feed denom: ${denom}`);
  }
}
