import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getEthUsdPrice } from "../helpers.js";
import { getMContractOnContext } from "../../types/eth/m.js";

export class M0Strategy implements TokenOracleStrategy {
  name = () => {
    return "M0";
  };
  supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.USDHL];
  public readonly M_DEPLOYMENT = "0x866A2BF4E572CbcF37D5071A7a58503Bfb36be1b";
  canHandle(token: string): boolean {
    // return this.supportedTokens.includes(token);
    return false; // Disable M0 strategy for now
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
    const M = getMContractOnContext(ctx, this.M_DEPLOYMENT);
    const index = await M.latestIndex();
    return index.scaleDown(12);
  }
}
