import { EthContext } from "@sentio/sdk/eth";
import {
  BASE_TOKEN_ADDRESSES,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { FallthroughError } from "../../shared/error.js";
import { getBtcEthPrice, getBtcUsdPrice, getEthUsdPrice } from "../helpers.js";

interface FixedRateConfig {
  value: number | string; // The fixed price (can be string for high precision)
  baseAsset: "ETH" | "USD" | "BTC"; // What the value means
  validUntil?: number; // UNIX timestamp (seconds) before which the value is valid
}

export class FixedRateOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "FixedRate";
  };
  private readonly tokenToFixed: Map<string, FixedRateConfig> = new Map([
    [
      MAINNET_TOKEN_ADDRESSES.SWELL,
      {
        value: 0.000012,
        baseAsset: "ETH",
        validUntil: 1750000000, // Example: valid until this UNIX time (seconds)
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.USDT0,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.USDC,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.USDT,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.USDC,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.USDH,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.USDHL,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.USDXL,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.USH,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HWAVE,
      {
        value: 0.004,
        baseAsset: "USD",
      },
    ],
    [
      BASE_TOKEN_ADDRESSES.USDC,
      {
        value: 1,
        baseAsset: "USD",
      },
    ],
    // ...add more tokens if needed
  ]);

  canHandle(token: string): boolean {
    return this.tokenToFixed.has(token);
  }

  private isApplicable(timestamp: number, config: FixedRateConfig): boolean {
    return !config.validUntil || timestamp <= config.validUntil;
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const config = this.tokenToFixed.get(token);
    if (!config) throw new Error("Not a fixed-rate token");

    // Use context timestamp (default to now if not provided)
    const now = (ctx as any).timestamp?.getTime
      ? Math.floor((ctx as any).timestamp.getTime() / 1000)
      : Math.floor(Date.now() / 1000);

    if (this.isApplicable(now, config)) {
      if (config.baseAsset === "ETH") return BigDecimal(config.value);
      if (config.baseAsset === "USD") {
        const ethUsd = await getEthUsdPrice(ctx);
        return BigDecimal(config.value).div(ethUsd);
      }
      if (config.baseAsset === "BTC") {
        const btcEth = await getBtcEthPrice(ctx);
        return BigDecimal(config.value).div(btcEth);
      }
      throw new Error(`Unsupported fixed rate base asset: ${config.baseAsset}`);
    }
    // If not applicable, throw so the registry can try the next strategy
    throw new FallthroughError(
      ctx,
      "Fixed rate rule not active",
      "getEthExchangeRate",
    );
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const config = this.tokenToFixed.get(token);
    if (!config) throw new Error("Not a fixed-rate token");

    // Use context timestamp (default to now if not provided)
    const now = (ctx as any).timestamp?.getTime
      ? Math.floor((ctx as any).timestamp.getTime() / 1000)
      : Math.floor(Date.now() / 1000);

    if (this.isApplicable(now, config)) {
      if (config.baseAsset === "USD") return BigDecimal(config.value);
      if (config.baseAsset === "ETH") {
        const ethUsd = await getEthUsdPrice(ctx);
        return BigDecimal(config.value).times(ethUsd);
      }
      if (config.baseAsset === "BTC") {
        const btcUsd = await getBtcUsdPrice(ctx);
        return BigDecimal(config.value).times(btcUsd);
      }
      throw new Error(`Unsupported fixed rate base asset: ${config.baseAsset}`);
    }
    // If not applicable, throw so the registry can try the next strategy
    throw new FallthroughError(
      ctx,
      "Fixed rate rule not active",
      "getEthExchangeRate",
    );
  }
}
