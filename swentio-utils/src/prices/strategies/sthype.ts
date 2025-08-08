import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getEthUsdPrice, getHypeUsdPrice } from "../helpers.js";
import { getStHYPEContractOnContext } from "../../types/eth/sthype.js";

export class StHypeRateStrategy implements TokenOracleStrategy {
  name = () => {
    return "stHype";
  };
  supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.WSTHYPE];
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
    const STHYPE_ADDRESS = "0xfFaa4a3D97fE9107Cef8a3F48c069F577Ff76cC1";
    const sthype = getStHYPEContractOnContext(ctx, STHYPE_ADDRESS);
    const hypeRate = await sthype.balancePerShare();
    const hypeUsdPrice = await getHypeUsdPrice(ctx);
    return hypeRate.scaleDown(18).times(hypeUsdPrice);
  }
}
