import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import {
  BASE_TOKEN_ADDRESSES,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  REDSTONE_ORACLES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { getRedstonePrice } from "../utils.js";
import { getBtcEthPrice, getBtcUsdPrice, getEthUsdPrice } from "../helpers.js";

interface RedstoneMapping {
  oracle: string; // Redstone oracle contract address
  denom: "USD" | "ETH" | "BTC"; // What value is returned as
  chainId?: EthChainId; // Optional, defaults to Ethereum
}

export class RedstoneOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "RedStone";
  };
  private readonly tokenToRedstone = new Map<string, RedstoneMapping>([
    // USD-denominated feed (most common)
    [
      SWELLCHAIN_TOKEN_ADDRESSES.USDT0,
      {
        oracle: REDSTONE_ORACLES.USDT,
        denom: "USD",
        chainId: EthChainId.SWELL_MAINNET,
      },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.RUSDC,
      {
        oracle: REDSTONE_ORACLES.USDC,
        denom: "USD",
        chainId: EthChainId.SWELL_MAINNET,
      },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.USDE,
      {
        oracle: REDSTONE_ORACLES.USDE,
        denom: "USD",
        chainId: EthChainId.SWELL_MAINNET,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.USDE,
      {
        oracle: REDSTONE_ORACLES.HYPEREVM_USDE,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SUSDE,
      {
        oracle: REDSTONE_ORACLES.SUSDE,
        denom: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.WHYPE,
      {
        oracle: REDSTONE_ORACLES.HYPE,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.STHYPE,
      {
        oracle: REDSTONE_ORACLES.HYPE,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.USDE,
      {
        oracle: REDSTONE_ORACLES.MAINNET_USDE,
        denom: "USD",
        chainId: EthChainId.ETHEREUM,
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.SUSDE,
      {
        oracle: REDSTONE_ORACLES.MAINNET_SUSDE,
        denom: "USD",
        chainId: EthChainId.ETHEREUM,
      },
    ],
    [
      BASE_TOKEN_ADDRESSES.USDE,
      {
        oracle: REDSTONE_ORACLES.HYPEREVM_USDE,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      BASE_TOKEN_ADDRESSES.SUSDE,
      {
        oracle: REDSTONE_ORACLES.SUSDE,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.USOL,
      {
        oracle: REDSTONE_ORACLES.HYPEREVM_SOL,
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
      },
    ],
    // ETH-denominated feed (less common)
    [
      SWELLCHAIN_TOKEN_ADDRESSES.WEETH,
      { oracle: REDSTONE_ORACLES.WEETH, denom: "ETH" },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.WEETH,
      { oracle: REDSTONE_ORACLES.WEETH, denom: "ETH" },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.EZETH,
      { oracle: REDSTONE_ORACLES.EZETH, denom: "ETH" },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.EZETH,
      { oracle: REDSTONE_ORACLES.EZETH, denom: "ETH" },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.RSETH,
      { oracle: REDSTONE_ORACLES.RSETH, denom: "ETH" },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.PZETH,
      { oracle: REDSTONE_ORACLES.PZETH, denom: "ETH" },
    ],
    // Add other tokens as needed
  ]);

  canHandle(token: string): boolean {
    return this.tokenToRedstone.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      oracle,
      denom,
      chainId = ctx.chainId,
    } = this.tokenToRedstone.get(token)!;
    const price = await getRedstonePrice(ctx, oracle, chainId);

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
    throw new Error(`Unsupported Redstone denom: ${denom}`);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      oracle,
      denom,
      chainId = ctx.chainId,
    } = this.tokenToRedstone.get(token)!;
    const price = await getRedstonePrice(ctx, oracle, chainId);

    if (denom === "USD") return price;
    if (denom === "ETH") {
      const ethUsd = await getEthUsdPrice(ctx);
      return price.multipliedBy(ethUsd);
    }
    if (denom === "BTC") {
      const btcUsd = await getBtcUsdPrice(ctx);
      return price.multipliedBy(btcUsd);
    }
    throw new Error(`Unsupported Redstone denom: ${denom}`);
  }
}
