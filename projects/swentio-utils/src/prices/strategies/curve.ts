import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import {
  CURVE_POOLS,
  MAINNET_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { getCurveOraclePrice } from "../utils.js";
import { getEthUsdPrice } from "../helpers.js";

interface CurveMapping {
  poolAddress: string;
  baseAsset: "ETH" | "USD" | "BTC";
  deployedChainId?: EthChainId;
  decimals?: number;
}

export class CurveOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "Curve";
  };
  private tokenToPool = new Map<string, CurveMapping>([
    [
      MAINNET_TOKEN_ADDRESSES.MSETH,
      {
        poolAddress: CURVE_POOLS.MSETH_ETH,
        baseAsset: "ETH",
        decimals: 18,
      },
    ],
    // ...more tokens
  ]);

  canHandle(token: string) {
    return this.tokenToPool.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      poolAddress,
      baseAsset,
      deployedChainId,
      decimals = 18,
    } = this.tokenToPool.get(token)!;
    const priceRaw = await getCurveOraclePrice(
      ctx,
      poolAddress,
      deployedChainId,
    );

    const price = priceRaw.scaleDown(decimals);

    if (baseAsset === "ETH") return price;
    if (baseAsset === "USD") {
      const ethUsd = await getEthUsdPrice(ctx);
      return price.div(ethUsd);
    }
    // ...handle BTC, etc.
    throw new Error(`Unsupported baseAsset for Curve oracle: ${baseAsset}`);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const {
      poolAddress,
      baseAsset,
      deployedChainId,
      decimals = 18,
    } = this.tokenToPool.get(token)!;
    const priceRaw = await getCurveOraclePrice(
      ctx,
      poolAddress,
      deployedChainId,
    );

    const price = priceRaw.scaleDown(decimals);

    if (baseAsset === "USD") return price;
    if (baseAsset === "ETH") {
      const ethUsd = await getEthUsdPrice(ctx);
      return price.times(ethUsd);
    }
    // ...handle BTC, etc.
    throw new Error(`Unsupported baseAsset for Curve oracle: ${baseAsset}`);
  }
}
