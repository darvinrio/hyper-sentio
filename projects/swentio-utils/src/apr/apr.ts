import { EthContext } from "@sentio/sdk/eth";
import { TokenRegistry } from "./registry/TokenRegistry.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { Token } from "@uniswap/sdk-core";
import { TokenConfig } from "../shared/types.js";

const tokenRegistry = new TokenRegistry();

/**
 * Calculates the Annual Percentage Rate (APR) for a given token using Uniswap Token object.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - Uniswap Token object containing address and decimals
 * @returns Promise resolving to the calculated APR as a percentage
 *
 * @example
 * ```
 * import { Token } from "@uniswap/sdk-core";
 *
 * const rswethToken = new Token(1, MAINNET_TOKEN_ADDRESSES.RSWETH, 18, 'rswETH');
 * const apr = await getAPR(ctx, rswethToken);
 * console.log(`APR: ${apr.toString()}%`);
 * ```
 */
export async function getAPR(
  ctx: EthContext,
  token: Token,
): Promise<BigDecimal>;

/**
 * Calculates the Annual Percentage Rate (APR) for a given token using address and decimals.
 * This is the original signature maintained for backward compatibility.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - Token contract address
 * @param decimals - Number of decimal places for the token
 * @returns Promise resolving to the calculated APR as a percentage
 *
 * @example
 * ```
 * const apr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);
 * console.log(`APR: ${apr.toString()}%`);
 * ```
 */
export async function getAPR(
  ctx: EthContext,
  token: string,
  decimals: number,
): Promise<BigDecimal>;

/**
 * Calculates the Annual Percentage Rate (APR) for a token configuration object.
 * Useful when working with tokens that have associated point campaigns.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param tokenConfig - Configuration object containing token and points information
 * @returns Promise resolving to the calculated APR as a percentage
 *
 * @example
 * ```
 * const config: TokenConfig = {
 *   token: new Token(1, MAINNET_TOKEN_ADDRESSES.EZETH, 18, 'ezETH'),
 *   points: [{ campaignId: "campaign1", pointId: "point1", ... }]
 * };
 * const apr = await getAPR(ctx, config);
 * ```
 */
export async function getAPR(
  ctx: EthContext,
  tokenConfig: TokenConfig,
): Promise<BigDecimal>;

/**
 * Implementation function that handles all three overload signatures.
 * Routes different input types to the appropriate internal processing.
 *
 * @internal
 */
export async function getAPR(
  ctx: EthContext,
  tokenOrToken: string | Token | TokenConfig,
  decimals?: number,
): Promise<BigDecimal> {
  // Determine which signature was used and extract token/decimals
  if (typeof tokenOrToken === "string") {
    return await _getAPR(ctx, tokenOrToken, decimals!);
  }
  if (tokenOrToken instanceof Token) {
    return await _getAPR(ctx, tokenOrToken.address, tokenOrToken.decimals);
  }
  if (isTokenConfig(tokenOrToken)) {
    return await _getAPR(
      ctx,
      tokenOrToken.token.address,
      tokenOrToken.token.decimals,
    );
  }
  throw new Error("Invalid token parameter type");
}

/**
 * Internal implementation that performs the actual APR calculation using the strategy pattern.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - Token contract address
 * @param decimals - Number of decimal places for the token
 * @returns Promise resolving to the calculated APR as a percentage
 *
 * @throws {Error} When token is not supported by any strategy
 * @throws {Error} When blockchain calls fail or calculation errors occur
 *
 * @private
 */
async function _getAPR(
  ctx: EthContext,
  token: string,
  decimals: number,
): Promise<BigDecimal> {
  try {
    const strategy = tokenRegistry.getStrategy(ctx, token);
    return await strategy.calculateAPR(ctx, token, decimals);
  } catch (error) {
    ctx.eventLogger.emit("aprError", {
      severity: LogLevel.ERROR,
      error: error.message,
      metadata: JSON.stringify({ token, decimals }),
    });
    throw error;
  }
}

/**
 * Type guard function to determine if an object matches the TokenConfig interface.
 *
 * @param obj - Object to check
 * @returns True if object is a valid TokenConfig
 *
 * @private
 */
function isTokenConfig(obj: any): obj is TokenConfig {
  return (
    obj &&
    typeof obj === "object" &&
    "token" in obj &&
    "points" in obj &&
    obj.token instanceof Token &&
    Array.isArray(obj.points)
  );
}
