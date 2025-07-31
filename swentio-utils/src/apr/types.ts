import { EthContext } from "@sentio/sdk/eth";
import { AprMetaDataId } from "./metadata.js";
import { BigDecimal } from "@sentio/sdk";

// TO BE SHOWN ON ROWS
// Single total APR variant
export interface SingleTotalAprOutput {
  apr: number; // Can be negative (e.g., -5)
  aprType: "SINGLE";
}

// Range total APR variant (exactly 2 values)
export interface RangeTotalAprOutput {
  apr: [number, number]; // Can include negatives (e.g., [-5, 10])
  aprType: "RANGE";
}

export type TotalAprOutput = SingleTotalAprOutput | RangeTotalAprOutput;

// TO BE SHOWN ON HOVER

// Single breakdown APR variant
export interface SingleAprOutput {
  apr: number; // Can be negative (e.g., -5)
  aprType: "SINGLE";
  aprMetadata: AprMetaDataId;
}

// Range breakdown APR variant (exactly 2 values)
export interface RangeAprOutput {
  apr: [number, number]; // Can include negatives (e.g., [-5, 10])
  aprType: "RANGE";
  aprMetadata: AprMetaDataId;
}

export type AprOutput = SingleAprOutput | RangeAprOutput;

/**
 * Strategy interface for calculating APR for different token types.
 *
 * @example
 * ```
 * class MyTokenStrategy implements TokenAPRStrategy {
 *   canHandle(token: string): boolean {
 *     return this.supportedTokens.includes(token);
 *   }
 *
 *   async calculateAPR(ctx: EthContext, token: string, decimals: number): Promise<BigDecimal> {
 *     // Implementation
 *   }
 * }
 * ```
 */
export interface TokenAPRStrategy {
  /**
   * Determines if this strategy can handle the given token address.
   *
   * @param token - The token contract address to check
   * @returns True if this strategy supports the token
   */
  canHandle(token: string): boolean;

  /**
   * Calculates the APR for the given token.
   *
   * @param ctx - Ethereum context for blockchain calls
   * @param token - Token contract address
   * @param decimals - Token decimal places for scaling calculations
   * @returns Promise resolving to the calculated APR as a percentage
   *
   * @throws {Error} When calculation fails or token is unsupported
   *
   * @example
   * ```
   * const apr = await strategy.calculateAPR(ctx, "0x123...", 18);
   * console.log(`APR: ${apr.toString()}%`);
   * ```
   */
  calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal>;
}
