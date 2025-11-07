import { EthContext } from "@sentio/sdk/eth";
import {
  BASE_TOKEN_ADDRESSES,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";

/**
 * Strategy for tokens that have zero APR or don't generate yield.
 * This includes native tokens, basic wrapped tokens, and non-yielding assets.
 *
 * @example
 * ```
 * // Adding a new token that doesn't generate APR
 * private readonly supportedTokens = [
 *   ...existing tokens,
 *   MAINNET_TOKEN_ADDRESSES.NEW_TOKEN,
 * ];
 * ```
 */
export class ZEROAprStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    // Native tokens - no yield by default
    SWELLCHAIN_TOKEN_ADDRESSES.ETH,
    MAINNET_TOKEN_ADDRESSES.ETH,

    // Wrapped tokens - typically 1:1 backing without yield
    SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
    MAINNET_TOKEN_ADDRESSES.SWBTC,
    SWELLCHAIN_TOKEN_ADDRESSES.WETH,
    MAINNET_TOKEN_ADDRESSES.WETH,
    // SWELLCHAIN_TOKEN_ADDRESSES.WBTC,
    MAINNET_TOKEN_ADDRESSES.WBTC,
    HYPEREVM_TOKEN_ADDRESSES.WHYPE,
    HYPEREVM_TOKEN_ADDRESSES.XAUT0,

    // Stablecoins without yield
    SWELLCHAIN_TOKEN_ADDRESSES.USDE,
    MAINNET_TOKEN_ADDRESSES.USDE,
    HYPEREVM_TOKEN_ADDRESSES.USDE,
    HYPEREVM_TOKEN_ADDRESSES.USDT0,
    HYPEREVM_TOKEN_ADDRESSES.USDXL,
    MAINNET_TOKEN_ADDRESSES.USDT,
    MAINNET_TOKEN_ADDRESSES.USDC,
    HYPEREVM_TOKEN_ADDRESSES.USH,
    HYPEREVM_TOKEN_ADDRESSES.USDC,
    HYPEREVM_TOKEN_ADDRESSES.USDH,
    HYPEREVM_TOKEN_ADDRESSES.USDHL,
    HYPEREVM_TOKEN_ADDRESSES.USR,
    BASE_TOKEN_ADDRESSES.USDC,
    BASE_TOKEN_ADDRESSES.USDE,

    // Governance tokens
    SWELLCHAIN_TOKEN_ADDRESSES.SWELL,
    MAINNET_TOKEN_ADDRESSES.SWELL,
    HYPEREVM_TOKEN_ADDRESSES.PEG,
    HYPEREVM_TOKEN_ADDRESSES.HWAVE,

    // Unit tokens
    HYPEREVM_TOKEN_ADDRESSES.UBTC,
    HYPEREVM_TOKEN_ADDRESSES.UETH,
    HYPEREVM_TOKEN_ADDRESSES.USOL,
    HYPEREVM_TOKEN_ADDRESSES.UPUMP,
    HYPEREVM_TOKEN_ADDRESSES.UFARTCOIN,
  ];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  /**
   * Always returns 0% APR for non-yielding tokens.
   *
   * @param ctx - Ethereum context (unused for zero strategy)
   * @param token - Token address (must be in supportedTokens list)
   * @param decimals - Token decimals (unused for zero strategy)
   * @returns Promise resolving to BigDecimal(0)
   *
   * @example
   * ```
   * const apr = await zeroStrategy.calculateAPR(ctx, MAINNET_TOKEN_ADDRESSES.ETH, 18);
   * // apr will always be BigDecimal(0)
   * ```
   */
  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    return BigDecimal(0);
  }
}
