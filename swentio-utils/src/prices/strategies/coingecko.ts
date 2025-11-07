import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getEthUsdPrice } from "../helpers.js";
import { getPriceBySymbol } from "@sentio/sdk/utils";

interface CoingeckoConfig {
  id: string; // The Coingecko id
}

export class CoingeckoStrategy implements TokenOracleStrategy {
  name = () => {
    return "Coingecko";
  };
  private readonly tokenToCoingecko: Map<string, CoingeckoConfig> = new Map([
    [
      HYPEREVM_TOKEN_ADDRESSES.WHYPE,
      {
        id: "HYPE",
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.STHYPE,
      {
        id: "HYPE",
      },
    ],
    // ...add more tokens if needed
  ]);

  canHandle(token: string): boolean {
    return this.tokenToCoingecko.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const config = this.tokenToCoingecko.get(token);
    if (!config) throw new Error("No Coingecko config for token");

    const usdRate = await this.getUsdExchangeRate(ctx, token);

    const ethUsd = await getEthUsdPrice(ctx);
    return BigDecimal(usdRate).div(ethUsd);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const config = this.tokenToCoingecko.get(token);
    if (!config) throw new Error("No Coingecko config for token");

    // Use context timestamp (default to now if not provided)
    const now = ctx.timestamp;
    const usdRate = await getPriceBySymbol(config.id, now);
    if (!usdRate) {
      throw new Error("No Coingecko rate for token");
    }
    return BigDecimal(usdRate);
  }
}
