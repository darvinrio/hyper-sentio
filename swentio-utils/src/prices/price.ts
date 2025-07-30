import { EthContext } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { isTokenConfig } from "../shared/utils.js";
import { TokenConfig } from "../shared/types.js";
import { OracleRegistry } from "./registry/OracleRegistry.js";
import { FallthroughError } from "../shared/error.js";

const oracleRegistry = new OracleRegistry();

/**
 * Resolves the underlying token address from a `Token`, `TokenConfig`, or direct string address.
 * @internal
 * @param input - A string address, Token object, or TokenConfig object
 * @returns The token contract address as a string
 */
function getTokenAddress(input: string | Token | TokenConfig): string {
  if (typeof input === "string") return input;
  if (input instanceof Token) return input.address;
  if (isTokenConfig(input)) return input.token.address;
  throw new Error("Invalid token parameter type");
}

/**
 * Retrieves the ETH exchange rate for a given token.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - Uniswap Token object representing the token
 * @returns Promise resolving to the exchange rate (in ETH) as a BigDecimal
 * @example
 * ```
 * const ethRate = await getEthExchangeRate(ctx, new Token(1, '0x...', 18, 'TKN'));
 * ```
 */
export async function getEthExchangeRate(
  ctx: EthContext,
  token: Token,
): Promise<BigDecimal>;

/**
 * Retrieves the ETH exchange rate for a given token address.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - The token contract address as a string
 * @returns Promise resolving to the exchange rate (in ETH) as a BigDecimal
 * @example
 * ```
 * const ethRate = await getEthExchangeRate(ctx, "0x123...");
 * ```
 */
export async function getEthExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal>;

/**
 * Retrieves the ETH exchange rate for a given TokenConfig object.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param tokenConfig - Token configuration object
 * @returns Promise resolving to the exchange rate (in ETH) as a BigDecimal
 * @example
 * ```
 * const ethRate = await getEthExchangeRate(ctx, tokenConfig);
 * ```
 */
export async function getEthExchangeRate(
  ctx: EthContext,
  tokenConfig: TokenConfig,
): Promise<BigDecimal>;

/**
 * Overload implementation for `getEthExchangeRate`.
 * Accepts a token address (string), Uniswap Token object, or TokenConfig.
 * Routes the call to the appropriate oracle strategy.
 *
 * @internal
 */
export async function getEthExchangeRate(
  ctx: EthContext,
  tokenOrConfig: string | Token | TokenConfig,
): Promise<BigDecimal> {
  const tokenAddress = getTokenAddress(tokenOrConfig);
  const strategies = oracleRegistry.getStrategies(tokenAddress);

  let lastError: any = null;

  if (!strategies || strategies.length === 0) {
    // No strategies found for this token, throw error
    throw new FallthroughError(
      ctx,
      `No oracle strategy found for token: ${tokenAddress}`,
      "getEthExchangeRate",
    );
  }

  for (const strategy of strategies) {
    try {
      return await strategy.getEthExchangeRate(ctx, tokenAddress);
    } catch (e) {
      lastError = e;
      // If the error is a FallthroughError (from Default), rethrow immediately
      if (e instanceof FallthroughError) {
        throw e;
      }
      ctx.eventLogger.emit("priceError", {
        severity: LogLevel.ERROR,
        error: e.message,
        method: "getEthExchangeRate",
        strategy: strategy.name(),
        metadata: JSON.stringify({ token: getTokenAddress(tokenOrConfig) }),
      });
    }
  }
  // If none succeeded, throw the last error
  throw (
    lastError ||
    new FallthroughError(
      ctx,
      `Unsupported token for ETH price: ${tokenAddress}`,
      "getEthExchangeRate",
    )
  );
}

/**
 * Retrieves the USD exchange rate for a given token.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - Uniswap Token object representing the token
 * @returns Promise resolving to the exchange rate (in USD) as a BigDecimal
 * @example
 * ```
 * const usdRate = await getUsdExchangeRate(ctx, new Token(1, '0x...', 18, 'TKN'));
 * ```
 */
export async function getUsdExchangeRate(
  ctx: EthContext,
  token: Token,
): Promise<BigDecimal>;

/**
 * Retrieves the USD exchange rate for a given token address.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - The token contract address as a string
 * @returns Promise resolving to the exchange rate (in USD) as a BigDecimal
 * @example
 * ```
 * const usdRate = await getUsdExchangeRate(ctx, "0x123...");
 * ```
 */
export async function getUsdExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal>;

/**
 * Retrieves the USD exchange rate for a given TokenConfig object.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param tokenConfig - Token configuration object
 * @returns Promise resolving to the exchange rate (in USD) as a BigDecimal
 * @example
 * ```
 * const usdRate = await getUsdExchangeRate(ctx, tokenConfig);
 * ```
 */
export async function getUsdExchangeRate(
  ctx: EthContext,
  tokenConfig: TokenConfig,
): Promise<BigDecimal>;

/**
 * Overload implementation for `getUsdExchangeRate`.
 * Accepts a token address (string), Uniswap Token object, or TokenConfig.
 * Routes the call to the appropriate oracle strategy.
 *
 * @internal
 */
export async function getUsdExchangeRate(
  ctx: EthContext,
  tokenOrConfig: string | Token | TokenConfig,
): Promise<BigDecimal> {
  const tokenAddress = getTokenAddress(tokenOrConfig);
  const strategies = oracleRegistry.getStrategies(tokenAddress);

  let lastError: any = null;

  if (!strategies || strategies.length === 0) {
    // No strategies found for this token, throw error
    throw new FallthroughError(
      ctx,
      `No oracle strategy found for token: ${tokenAddress}`,
      "getUsdExchangeRate",
    );
  }

  for (const strategy of strategies) {
    try {
      return await strategy.getUsdExchangeRate(ctx, tokenAddress);
    } catch (e) {
      lastError = e;
      // If the error is a FallthroughError (from Default), rethrow immediately
      if (e instanceof FallthroughError) {
        throw e;
      }
      ctx.eventLogger.emit("priceError", {
        severity: LogLevel.ERROR,
        error: e.message,
        method: "getUsdExchangeRate",
        strategy: strategy.name(),
        metadata: JSON.stringify({ token: getTokenAddress(tokenOrConfig) }),
      });
    }
  }
  // If none succeeded, throw the last error
  throw (
    lastError ||
    new FallthroughError(
      ctx,
      `Unsupported token for USD price: ${tokenAddress}`,
      "getUsdExchangeRate",
    )
  );
}
