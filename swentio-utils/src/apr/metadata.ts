import { EthContext } from "@sentio/sdk/eth";
import { HYPER_EVM_TOKENS, HyperEvmTokens } from "../shared/tokens.js";
import { FallthroughError } from "../shared/error.js";
import { Token } from "@uniswap/sdk-core";
import { TokenConfig } from "../shared/types.js";
import { isTokenConfig } from "../shared/utils.js";

/**
 * Manual metadata IDs for tokens that don't follow the standard token symbol pattern.
 * These are used for special cases like DEX protocols or custom integrations.
 */
const MANUAL_APR_METADATA_IDS = [
  "curve_dex",
  "hypurr_lend",
  "hypurr_borrow",
  "bal_dex",
  "obunni",
  "bunni_dex",
  "morpho_borrow",
  "morpho_supply",
  "timeswap_borrow",
  "timeswap_supply",
  "kitten_dex",
  // Add more as needed
] as const;

/**
 * Enumeration of all available APR metadata identifiers.
 * Combines token symbols (in lowercase) from HYPER_EVM_TOKENS with manual IDs.
 * Used to identify and categorize different token types for APR calculations.
 */
export const AprMetaDataId = {
  // Token symbols (lowercase)
  ...(Object.keys(HYPER_EVM_TOKENS) as HyperEvmTokens[]).reduce(
    (acc, key) => {
      acc[key.toLowerCase()] = key.toLowerCase();
      return acc;
    },
    {} as Record<string, string>,
  ),

  // Manual IDs
  ...MANUAL_APR_METADATA_IDS.reduce(
    (acc, key) => {
      acc[key] = key;
      return acc;
    },
    {} as Record<string, string>,
  ),
} as const;

/**
 * Type representing valid APR metadata identifier values.
 * Used to ensure type safety when referencing metadata IDs.
 */
export type AprMetaDataId = keyof typeof AprMetaDataId;

/**
 * Creates a reverse mapping from token contract addresses to their corresponding metadata IDs.
 * This mapping enables efficient lookup of metadata IDs by token address.
 *
 * @returns Record mapping lowercase token addresses to their AprMetaDataId
 * @private
 */
const createAddressToMetadataIdMap = (): Record<string, AprMetaDataId> => {
  const mapping: Record<string, AprMetaDataId> = {};

  // Map each token address to its lowercase symbol
  Object.entries(HYPER_EVM_TOKENS).forEach(([symbol, token]) => {
    mapping[token.address.toLowerCase()] =
      symbol.toLowerCase() as AprMetaDataId;
  });

  return mapping;
};

/**
 * Pre-computed mapping from token addresses to metadata IDs for efficient lookups.
 * @private
 */
const ADDRESS_TO_METADATA_ID = createAddressToMetadataIdMap();

/**
 * Retrieves the APR metadata identifier for a given token using Uniswap Token object.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - Uniswap Token object containing address and other token information
 * @returns The corresponding AprMetaDataId for the token
 *
 * @example
 * ```
 * import { Token } from "@uniswap/sdk-core";
 *
 * const rswethToken = new Token(1, MAINNET_TOKEN_ADDRESSES.RSWETH, 18, 'rswETH');
 * const metadataId = getMetadataId(ctx, rswethToken);
 * console.log(`Metadata ID: ${metadataId}`);
 * ```
 */
export function getMetadataId(ctx: EthContext, token: Token): AprMetaDataId;

/**
 * Retrieves the APR metadata identifier for a given token using its contract address.
 * This is useful when you only have the token address available.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - Token contract address (hex string)
 * @returns The corresponding AprMetaDataId for the token
 *
 * @example
 * ```
 * const metadataId = getMetadataId(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH);
 * console.log(`Metadata ID: ${metadataId}`);
 * ```
 */
export function getMetadataId(ctx: EthContext, token: string): AprMetaDataId;

/**
 * Retrieves the APR metadata identifier for a token configuration object.
 * Useful when working with tokens that have associated point campaigns or other metadata.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param tokenConfig - Configuration object containing token and points information
 * @returns The corresponding AprMetaDataId for the token
 *
 * @example
 * ```
 * const config: TokenConfig = {
 *   token: new Token(1, MAINNET_TOKEN_ADDRESSES.EZETH, 18, 'ezETH'),
 *   points: [{ campaignId: "campaign1", pointId: "point1", ... }]
 * };
 * const metadataId = getMetadataId(ctx, config);
 * console.log(`Metadata ID: ${metadataId}`);
 * ```
 */
export function getMetadataId(
  ctx: EthContext,
  tokenConfig: TokenConfig,
): AprMetaDataId;

/**
 * Implementation function that handles all three overload signatures.
 * Routes different input types to the appropriate internal processing.
 *
 * @internal
 */
export function getMetadataId(
  ctx: EthContext,
  tokenOrToken: string | Token | TokenConfig,
): AprMetaDataId {
  // Determine which signature was used and extract token address
  if (typeof tokenOrToken === "string") {
    return _getMetadataId(ctx, tokenOrToken);
  }
  if (tokenOrToken instanceof Token) {
    return _getMetadataId(ctx, tokenOrToken.address);
  }
  if (isTokenConfig(tokenOrToken)) {
    return _getMetadataId(ctx, tokenOrToken.token.address);
  }
  throw new Error("Invalid token parameter type");
}

/**
 * Internal implementation that maps token address to AprMetaDataId using pre-computed lookup table.
 * Performs case-insensitive address matching against known token addresses.
 *
 * @param ctx - Ethereum context for blockchain interactions
 * @param token - Token contract address (hex string)
 * @returns The corresponding AprMetaDataId for the token
 *
 * @throws {FallthroughError} When token address is not found in the supported tokens registry
 *
 * @private
 */
function _getMetadataId(ctx: EthContext, token: string): AprMetaDataId {
  const normalizedAddress = token.toLowerCase();

  // Check if we have a direct mapping for this address
  const metadataId = ADDRESS_TO_METADATA_ID[normalizedAddress];

  if (metadataId) {
    return metadataId;
  }

  // If no direct mapping found, throw error
  throw new FallthroughError(
    ctx,
    `Unsupported token address: ${token}`,
    "TokenRegistry",
  );
}
