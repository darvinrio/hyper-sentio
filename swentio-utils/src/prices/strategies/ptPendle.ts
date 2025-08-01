import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { pendleConfigs } from "../../pendle/constants.js";
import { getPTRate } from "../../pendle/utils.js";
import { getEthExchangeRate, getUsdExchangeRate } from "../price.js";

interface PTMarketMapping {
  market: string;
  underlying: string;
}

export class PtPendleOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "Pendle-PT";
  };
  private readonly ptToMarket = new Map<string, PTMarketMapping>(
    Object.values(pendleConfigs).map((config) => [
      config.PT,
      {
        market: config.PT,
        underlying: config.UNDERLYING,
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
    const { market, underlying } = this.ptToMarket.get(token)!;
    const [ptPrice, underlyingPrice] = await Promise.all([
      getPTRate(ctx, market),
      getEthExchangeRate(ctx, underlying),
    ]);
    return ptPrice.multipliedBy(underlyingPrice);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const { market, underlying } = this.ptToMarket.get(token)!;
    const [ptPrice, underlyingPrice] = await Promise.all([
      getPTRate(ctx, market),
      getUsdExchangeRate(ctx, underlying),
    ]);
    return ptPrice.multipliedBy(underlyingPrice);
  }
}
