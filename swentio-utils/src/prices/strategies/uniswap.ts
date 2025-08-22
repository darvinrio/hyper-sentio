import { Token } from "@uniswap/sdk-core";
import {
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
  UNISWAP_V3_POOLS,
} from "../../shared/constants.js";
import { HYPER_EVM_TOKENS, MAINNET_TOKENS } from "../../shared/tokens.js";
import { TokenOracleStrategy } from "../types.js";
import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { getSlot0Price } from "../utils.js";
import { getEthUsdPrice, getHypeUsdPrice } from "../helpers.js";

interface UniswapMapping {
  poolAddress: string; // Uniswap V3 pool
  token0: Token;
  token1: Token;
  baseAsset: "ETH" | "USD" | "BTC" | "HYPE";
  deployedChainId?: EthChainId;
}

export class UniswapOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "Uniswap";
  };
  private tokenToPool = new Map<string, UniswapMapping>([
    [
      SWELLCHAIN_TOKEN_ADDRESSES.KING,
      {
        poolAddress: UNISWAP_V3_POOLS.KING_ETH,
        token0: MAINNET_TOKENS.KING,
        token1: MAINNET_TOKENS.WETH,
        baseAsset: "ETH",
      },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.ENA,
      {
        poolAddress: UNISWAP_V3_POOLS.ENA_WETH,
        token0: MAINNET_TOKENS.ENA,
        token1: MAINNET_TOKENS.WETH,
        baseAsset: "ETH",
      },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWELL,
      {
        poolAddress: UNISWAP_V3_POOLS.SWELL_ETH,
        token0: MAINNET_TOKENS.SWELL,
        token1: MAINNET_TOKENS.WETH,
        baseAsset: "ETH",
      },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.RSWELL,
      {
        poolAddress: UNISWAP_V3_POOLS.SWELL_ETH,
        token0: MAINNET_TOKENS.SWELL,
        token1: MAINNET_TOKENS.WETH,
        baseAsset: "ETH",
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.SWELL,
      {
        poolAddress: UNISWAP_V3_POOLS.SWELL_ETH,
        token0: MAINNET_TOKENS.SWELL,
        token1: MAINNET_TOKENS.WETH,
        baseAsset: "ETH",
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.RSWELL,
      {
        poolAddress: UNISWAP_V3_POOLS.SWELL_ETH,
        token0: MAINNET_TOKENS.SWELL,
        token1: MAINNET_TOKENS.WETH,
        baseAsset: "ETH",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.PEG,
      {
        poolAddress: UNISWAP_V3_POOLS.PEG_WHYPE,
        token0: HYPER_EVM_TOKENS.PEG,
        token1: HYPER_EVM_TOKENS.WHYPE,
        baseAsset: "HYPE",
        deployedChainId: EthChainId.HYPER_EVM,
      },
    ],
    // Add any other tokens
  ]);

  canHandle(token: string) {
    return this.tokenToPool.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const { poolAddress, token0, token1, baseAsset, deployedChainId } =
      this.tokenToPool.get(token)!;
    const price = await getSlot0Price(
      poolAddress,
      token0,
      token1,
      ctx,
      deployedChainId,
    );

    // If direct in ETH, return price as is
    if (baseAsset === "ETH") return BigDecimal(price.toSignificant(6));
    if (baseAsset === "USD") {
      // Convert USD to ETH
      const ethUsd = await getEthUsdPrice(ctx);
      return BigDecimal(price.toSignificant(6)).div(ethUsd);
    }
    // ...handle BTC, etc.
    throw new Error(`Unsupported baseAsset for Uniswap oracle: ${baseAsset}`);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const { poolAddress, token0, token1, baseAsset, deployedChainId } =
      this.tokenToPool.get(token)!;
    const price = await getSlot0Price(
      poolAddress,
      token0,
      token1,
      ctx,
      deployedChainId,
    );

    // If direct in USD, return price as is
    if (baseAsset === "USD") return BigDecimal(price.toSignificant(6));
    if (baseAsset === "ETH") {
      // Convert USD to ETH
      const ethUsd = await getEthUsdPrice(ctx);
      return BigDecimal(price.toSignificant(6)).times(ethUsd);
    }
    if (baseAsset === "HYPE") {
      // Convert HYPE to USD
      const hypeUsd = await getHypeUsdPrice(ctx);
      return BigDecimal(price.toSignificant(6)).times(hypeUsd);
    }
    // ...handle BTC, etc.
    throw new Error(`Unsupported baseAsset for Uniswap oracle: ${baseAsset}`);
  }
}
