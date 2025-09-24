import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getEthUsdPrice, getHypeUsdPrice } from "../helpers.js";
import { getBeHypeStakingCoreContractOnContext } from "../../types/eth/behypestakingcore.js";

export class BeHypeRateStrategy implements TokenOracleStrategy {
  name = () => {
    return "beHype";
  };
  supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.BEHYPE];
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
    const [BEhypeRate, hypeUsdPrice] = await Promise.all([
      this.getHypeExchangeRate(ctx, token),
      getHypeUsdPrice(ctx),
    ]);
    return BEhypeRate.times(hypeUsdPrice);
  }

  async getHypeExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const STAKING_CORE = "0xCeaD893b162D38e714D82d06a7fe0b0dc3c38E0b";
    const stakingCore = getBeHypeStakingCoreContractOnContext(
      ctx,
      STAKING_CORE,
    );
    const beHypeRate = await stakingCore.BeHYPEToHYPE(10n ** 18n);
    return beHypeRate.scaleDown(18);
  }
}
