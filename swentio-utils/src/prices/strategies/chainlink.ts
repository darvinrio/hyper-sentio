import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import {
  CHAINLINK_ORACLES,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { getChainlinkPrice } from "../utils.js";
import { getBtcEthPrice, getBtcUsdPrice, getEthUsdPrice } from "../helpers.js";

interface ChainlinkMapping {
  oracle: string; // Chainlink oracle contract address
  denom: "USD" | "ETH" | "BTC"; // What value is returned as
  chainId?: EthChainId; // Optional, defaults to Ethereum
  decimals?: number;
}

export class ChainlinkOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "Chainlink";
  };
  private readonly tokenToChainlink = new Map<string, ChainlinkMapping>([
    // USD-denominated feed (most common)
    [
      SWELLCHAIN_TOKEN_ADDRESSES.XVELO,
      {
        oracle: CHAINLINK_ORACLES.VELO_USD,
        denom: "USD",
        chainId: EthChainId.OPTIMISM,
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.WBTC,
      {
        oracle: CHAINLINK_ORACLES.BTC_USD,
        denom: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.UBTC,
      {
        oracle: CHAINLINK_ORACLES.BTC_USD,
        denom: "USD",
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.WETH,
      {
        oracle: CHAINLINK_ORACLES.ETH_USD,
        denom: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.UETH,
      {
        oracle: CHAINLINK_ORACLES.ETH_USD,
        denom: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.XAUT0,
      {
        oracle: CHAINLINK_ORACLES.XAU_USD,
        denom: "USD",
      },
    ],
    [ 
      HYPEREVM_TOKEN_ADDRESSES.USR,
      {
        oracle: CHAINLINK_ORACLES.USR_USD,
        denom: "USD",
      },
    ],
    // ETH-denominated feed (less common)
    [
      MAINNET_TOKEN_ADDRESSES.WBTC,
      {
        oracle: CHAINLINK_ORACLES.BTC_ETH,
        denom: "ETH",
      },
    ],
    // Add other tokens as needed
  ]);

  canHandle(token: string): boolean {
    return this.tokenToChainlink.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      oracle,
      denom,
      chainId = EthChainId.ETHEREUM,
      decimals = 18,
    } = this.tokenToChainlink.get(token)!;
    const price = await getChainlinkPrice(ctx, oracle, chainId);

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
    throw new Error(`Unsupported Chainlink denom: ${denom}`);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      oracle,
      denom,
      chainId = EthChainId.ETHEREUM,
      decimals = 18,
    } = this.tokenToChainlink.get(token)!;
    const price = await getChainlinkPrice(ctx, oracle, chainId);

    if (denom === "USD") return price;
    if (denom === "ETH") {
      const ethUsd = await getEthUsdPrice(ctx);
      return price.multipliedBy(ethUsd);
    }
    if (denom === "BTC") {
      const btcUsd = await getBtcUsdPrice(ctx);
      return price.multipliedBy(btcUsd);
    }
    throw new Error(`Unsupported Chainlink denom: ${denom}`);
  }
}
