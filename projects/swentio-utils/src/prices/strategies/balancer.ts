import { EthContext } from "@sentio/sdk/eth";
import {
  BALANCER_HELPERS,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { getUsdPrice } from "../utils.js";
import { BigDecimal } from "@sentio/sdk";
import { getBalancerRateProviderContractOnContext } from "../../types/eth/balancerrateprovider.js";

export class BalancerOracleStrategy implements TokenOracleStrategy {
  private readonly tokenToRateProvider = new Map<
    string,
    { rateProvider: string; decimals?: number }
  >([
    // Add token-address to rate-provider mapping here.
    [
      SWELLCHAIN_TOKEN_ADDRESSES.EZETH,
      { rateProvider: BALANCER_HELPERS.EZETH_ORACLE, decimals: 18 },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.EZETH,
      { rateProvider: BALANCER_HELPERS.EZETH_ORACLE, decimals: 18 },
    ],
    // ...repeat for all balancer-based tokens
  ]);

  canHandle(token: string): boolean {
    return this.tokenToRateProvider.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const { rateProvider, decimals = 18 } =
      this.tokenToRateProvider.get(token)!;
    return (
      await getBalancerRateProviderContractOnContext(
        ctx,
        rateProvider,
      ).getRate()
    ).scaleDown(decimals);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const ethRate = await this.getEthExchangeRate(ctx, token);
    const ethUsd = await getUsdPrice(ctx, "ETH");
    return ethRate.multipliedBy(ethUsd);
  }
}
