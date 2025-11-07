import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getEthUsdPrice, getHypeUsdPrice } from "../helpers.js";
import { getMHYPEContractOnContext } from "../../types/eth/mhype.js";

export class HyperpieRateStrategy implements TokenOracleStrategy {
  name = () => {
    return "Hyperpie";
  };
  supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.MHYPE];
  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const usdRate = await this.getUsdExchangeRate(ctx, token);
    const ethUsd = await getEthUsdPrice(ctx);
    return usdRate.div(ethUsd);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const [mhypeRate, hypeUsdPrice] = await Promise.all([
      this.getHypeExchangeRate(ctx, token),
      getHypeUsdPrice(ctx),
    ]);
    return mhypeRate.times(hypeUsdPrice);
  }

  async getHypeExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const mhypeContract = getMHYPEContractOnContext(ctx, token);
    const mhypeRate = await mhypeContract.exchangeRateToUnderlying();
    return mhypeRate.scaleDown(18);
  }
}
