import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getEthUsdPrice, getHypeUsdPrice } from "../helpers.js";
import { getUpshiftTokenizedAccountContractOnContext } from "../../types/eth/upshifttokenizedaccount.js";

export class UpshiftRedeemStrategy implements TokenOracleStrategy {
  name = () => {
    return "upshiftRedeem";
  };
  supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.HBHYPE];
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
    const tokenizedAccount = getUpshiftTokenizedAccountContractOnContext(
      ctx,
      token,
    );
    const hypeRate = await tokenizedAccount.previewRedeem(10n ** 18n);
    const hypeUsdPrice = await getHypeUsdPrice(ctx);
    return hypeRate.scaleDown(18).times(hypeUsdPrice);
  }
}
