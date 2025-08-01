import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { pendleConfigs } from "../../pendle/constants.js";
import { getPTRate } from "../../pendle/utils.js";
import { getEthExchangeRate, getUsdExchangeRate } from "../price.js";
import { PendleConfig } from "../../pendle/types.js";

interface PTConfigMapping {
  config: PendleConfig;
}

export class PtPendleOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "Pendle-PT";
  };
  private readonly ptToMarket = new Map<string, PTConfigMapping>(
    Object.values(pendleConfigs).map((config) => [
      config.PT,
      {
        config: config,
      },
    ]),
  );

  canHandle(token: string): boolean {
    return this.ptToMarket.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const { config } = this.ptToMarket.get(token)!;
    const [ptPrice, underlyingPrice] = await Promise.all([
      getPTRate(ctx, config.LP),
      getEthExchangeRate(ctx, config.UNDERLYING),
    ]);
    return ptPrice.multipliedBy(underlyingPrice);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const { config } = this.ptToMarket.get(token)!;
    const [ptPrice, underlyingPrice] = await Promise.all([
      getPTRate(ctx, config.LP),
      getUsdExchangeRate(ctx, config.UNDERLYING),
    ]);
    return ptPrice.multipliedBy(underlyingPrice);
  }
}
