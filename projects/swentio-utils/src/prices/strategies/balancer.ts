import { EthContext, EthChainId } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { TokenOracleStrategy } from "../types.js";
import { BALANCER_HELPERS, EARN_ACCOUNTANTS, HYPEREVM_TOKEN_ADDRESSES, MAINNET_TOKEN_ADDRESSES, SWELLCHAIN_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { getEthPrice, getRate, getUsdPrice } from "../utils.js";

type UnderlyingAsset = "ETH" | "BTC" | "USD";

interface BalancerMapping {
  rateProvider: string;
  decimals?: number;
  baseAsset: UnderlyingAsset;        // What asset the rate is denominated in
  deployedChainId?: EthChainId;      // Where is the rateProvider deployed?
}

export class BalancerRateOracleStrategy implements TokenOracleStrategy {
  private tokenToMapping = new Map<string, BalancerMapping>([
    [
      MAINNET_TOKEN_ADDRESSES.EZETH,
      {
        rateProvider: BALANCER_HELPERS.EZETH_ORACLE,
        decimals: 18,
        baseAsset: "ETH",
        deployedChainId: EthChainId.ETHEREUM,
      }
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.EZETH,
      {
        rateProvider: BALANCER_HELPERS.EZETH_ORACLE,
        decimals: 18,
        baseAsset: "ETH",
        deployedChainId: EthChainId.ETHEREUM,
      }
    ],
    [
      MAINNET_TOKEN_ADDRESSES.EARNETH,
      {
        rateProvider: EARN_ACCOUNTANTS.EARNETH,
        decimals: 18,
        baseAsset: "ETH",
        deployedChainId: EthChainId.ETHEREUM,
      }
    ],
    [
      MAINNET_TOKEN_ADDRESSES.EARNBTC,
      {
        rateProvider: EARN_ACCOUNTANTS.EARNBTC,
        decimals: 8,
        baseAsset: "BTC",
        deployedChainId: EthChainId.ETHEREUM,
      }
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.EARNETH,
      {
        rateProvider: EARN_ACCOUNTANTS.EARNETH,
        decimals: 18,
        baseAsset: "ETH",
        deployedChainId: EthChainId.ETHEREUM,
      }
    ],
    [
      SWELLCHAIN_TOKEN_ADDRESSES.EARNBTC,
      {
        rateProvider: EARN_ACCOUNTANTS.EARNBTC,
        decimals: 8,
        baseAsset: "BTC",
        deployedChainId: EthChainId.ETHEREUM,
      }
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HWHLP,
      {
        rateProvider: EARN_ACCOUNTANTS.HWHLP,
        decimals: 6,
        baseAsset: "USD",
        deployedChainId: EthChainId.HYPER_EVM,
      }
    ],
    [
      MAINNET_TOKEN_ADDRESSES.HWHLP,
      {
        rateProvider: EARN_ACCOUNTANTS.HWHLP,
        decimals: 6,
        baseAsset: "USD",
        deployedChainId: EthChainId.ETHEREUM,
      }
    ],
    // ...add more tokens as required
  ]);

  canHandle(token: string): boolean {
    return this.tokenToMapping.has(token);
  }

  /**
   * Returns price in ETH for this token
   */
  async getEthExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal> {
    const mapping = this.tokenToMapping.get(token);
    if (!mapping) throw new Error("Token not handled by BalancerRateOracleStrategy");

    // 1) Get rate from provider ONCE
    const rate = await getRate(
      ctx,
      mapping.rateProvider,
      mapping.decimals ?? 18,
      mapping.deployedChainId ?? EthChainId.ETHEREUM // explicit for clarity
    );

    // 2) Convert as necessary
    switch (mapping.baseAsset) {
      case "ETH":
        return rate;
      case "BTC":
        // Get BTC/ETH price
        return rate.multipliedBy(await getEthPrice(ctx, "BTC"));
      case "USD":
        // If rate is in USD, convert to ETH by dividing by ETH/USD
        return rate.div(await getUsdPrice(ctx, "ETH"));
      default:
        throw new Error(`Unknown base asset: ${mapping.baseAsset}`);
    }
  }

  /**
   * Returns price in USD for this token.
   */
  async getUsdExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal> {
    const mapping = this.tokenToMapping.get(token);
    if (!mapping) throw new Error("Token not handled by BalancerRateOracleStrategy");

    // 1) Get rate from provider ONCE
    const rate = await getRate(
      ctx,
      mapping.rateProvider,
      mapping.decimals ?? 18,
      mapping.deployedChainId ?? EthChainId.ETHEREUM // explicit for clarity
    );

    // 2) Convert as necessary
    switch (mapping.baseAsset) {
      case "USD":
        return rate;
      case "BTC":
        return rate.times(await getUsdPrice(ctx, "BTC"));
      case "ETH":
        return rate.times(await getUsdPrice(ctx, "ETH"));
      default:
        throw new Error(`Unknown base asset: ${mapping.baseAsset}`);
    }
  }
}
