import { EthContext } from "@sentio/sdk/eth";
import {
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
  VAULT_RATE_PROVIDERS,
} from "../../shared/constants.js";
import { TokenAPRStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getBalancerRateApr } from "../../prices/utils.js";

export class BalancerTokenStrategy implements TokenAPRStrategy {
  private readonly tokenConfig = new Map([
    // Simple tokens with single rate provider
    [
      SWELLCHAIN_TOKEN_ADDRESSES.EZETH,
      {
        rateProvider: VAULT_RATE_PROVIDERS.EZETH,
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.EZETH,
      {
        rateProvider: VAULT_RATE_PROVIDERS.EZETH,
      },
    ],

    // Tokens requiring historical comparison
    [
      SWELLCHAIN_TOKEN_ADDRESSES.PZETH,
      {
        rateProvider: VAULT_RATE_PROVIDERS.PZETH,
        oldRateProvider: VAULT_RATE_PROVIDERS.PZETH_OLD,
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.PZETH,
      {
        rateProvider: VAULT_RATE_PROVIDERS.PZETH,
        oldRateProvider: VAULT_RATE_PROVIDERS.PZETH_OLD,
      },
    ],

    // Special case: WEETH uses token address as rate provider
    [
      SWELLCHAIN_TOKEN_ADDRESSES.WEETH,
      {
        rateProvider: MAINNET_TOKEN_ADDRESSES.WEETH,
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.WEETH,
      {
        rateProvider: MAINNET_TOKEN_ADDRESSES.WEETH,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.WEETH,
      {
        rateProvider: MAINNET_TOKEN_ADDRESSES.WEETH,
      },
    ],

    // More standard rate provider mappings
    [
      SWELLCHAIN_TOKEN_ADDRESSES.RSETH,
      {
        rateProvider: VAULT_RATE_PROVIDERS.RSETH,
      },
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.WSTETH,
      {
        rateProvider: VAULT_RATE_PROVIDERS.WSTETH,
      },
    ],
  ]);

  canHandle(token: string): boolean {
    return this.tokenConfig.has(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const config = this.tokenConfig.get(token);
    if (!config) {
      throw new Error(`Configuration not found for token: ${token}`);
    }

    // Call getBalancerRateApr with oldRateProvider if present
    return await getBalancerRateApr(
      ctx,
      config.rateProvider,
      decimals,
      config.oldRateProvider, // This will be undefined for tokens that don't need it
    );
  }
}
