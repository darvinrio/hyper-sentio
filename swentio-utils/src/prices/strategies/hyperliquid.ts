import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getEthUsdPrice } from "../helpers.js";
import { getHyperliquidPrice } from "../../hyperliquid/utils.js";

interface HLConfig {
  id: string; // The coin symbol for Hyperliquid API
}

export class HLStrategy implements TokenOracleStrategy {
  name = () => {
    return "HL";
  };
  private readonly tokenToHL: Map<string, HLConfig> = new Map([
    [
      HYPEREVM_TOKEN_ADDRESSES.HWAVE,
      {
        id: "HWAVE",
      },
    ],
    // ...add more tokens if needed
  ]);

  canHandle(token: string): boolean {
    return this.tokenToHL.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const config = this.tokenToHL.get(token);
    if (!config) throw new Error("No HL config for token");

    const usdRate = await this.getUsdExchangeRate(ctx, token);

    const ethUsd = await getEthUsdPrice(ctx);
    return BigDecimal(usdRate).div(ethUsd);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const config = this.tokenToHL.get(token);
    if (!config) throw new Error("No HL config for token");

    return await getHyperliquidPrice(ctx, config.id);
  }
}
