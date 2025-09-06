import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getEthUsdPrice, getHypeUsdPrice } from "../helpers.js";
import { getKHypeStakingAccountantContractOnContext } from "../../types/eth/khypestakingaccountant.js";

export class KHypeRateStrategy implements TokenOracleStrategy {
  name = () => {
    return "stHype";
  };
  supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.KHYPE];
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
    const [khypeRate, hypeUsdPrice] = await Promise.all([
      this.getHypeExchangeRate(ctx, token),
      getHypeUsdPrice(ctx),
    ]);
    return khypeRate.times(hypeUsdPrice);
  }

  async getHypeExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const STAKING_ACCOUNTANT = "0x9209648Ec9D448EF57116B73A2f081835643dc7A";
    const stakingAccountant = getKHypeStakingAccountantContractOnContext(
      ctx,
      STAKING_ACCOUNTANT,
    );
    const khypeRate = await stakingAccountant.kHYPEToHYPE(10n ** 18n);
    return khypeRate.scaleDown(18);
  }
}
