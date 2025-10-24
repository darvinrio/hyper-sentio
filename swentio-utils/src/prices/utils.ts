import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { Price, Token } from "@uniswap/sdk-core";

import { getChainlinkOracleContract } from "../types/eth/chainlinkoracle.js";
import { getUniswapV3PoolContract } from "../types/eth/uniswapv3pool.js";

import { tickToPrice } from "@uniswap/v3-sdk";
import { getRedstoneOraclePriceFeedContract } from "../types/eth/redstoneoraclepricefeed.js";
import { getCurveStableSwapContract } from "../types/eth/curvestableswap.js";
import { getBalancerRateProviderContract } from "../types/eth/balancerrateprovider.js";
import { getChainBlockAtTimestamp } from "../shared/utils.js";
import { getAggregatorFeedContract } from "../types/eth/aggregatorfeed.js";
import { getERC4626Contract } from "../types/eth/erc4626.js";
import { getERC20Contract } from "@sentio/sdk/eth/builtin/erc20";

/**
 * Retrieves the price from a Chainlink oracle at a specified timestamp on a given Ethereum chain.
 *
 * This function estimates the block number at the target timestamp using `getChainBlockAtTimestamp`,
 * then queries the Chainlink oracle contract for the latest answer and decimals at that block.
 * The raw price is scaled down by the decimals to return a normalized BigDecimal value.
 *
 * @param ctx - The Ethereum context containing chain and block information.
 * @param oracleAddress - The address of the Chainlink oracle contract.
 * @param deployedChainId - The chain ID where the oracle is deployed (e.g., EthChainId.ETHEREUM). Defaults to Ethereum mainnet.
 * @param targetTimestamp - The date and time for which to retrieve the price. Defaults to the context's timestamp.
 * @returns A promise that resolves to the scaled price as a BigDecimal.
 * @throws {Error} If block estimation fails, contract calls fail (e.g., network errors or invalid responses), or scaling encounters issues. Errors from `getChainBlockAtTimestamp` or contract interactions are propagated.
 *
 * @example
 * // Example 1: Get the Chainlink ETH/USD price on Ethereum mainnet at a specific timestamp
 * const price = await getChainlinkPrice(ctx, "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419", EthChainId.ETHEREUM, new Date("2024-01-01T00:00:00Z"));
 *
 * @example
 * // Example 2: Get the price on Swell mainnet at the current context timestamp (uses defaults)
 * const swellPrice = await getChainlinkPrice(ctx, "0x123...abc", EthChainId.SWELL_MAINNET);
 *
 * @example
 * // Example 3: Get the price on Ethereum at the context timestamp (defaults to ctx.timestamp and EthChainId.ETHEREUM)
 * const ethPrice = await getChainlinkPrice(ctx, "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419");
 */
export async function getChainlinkPrice(
  ctx: EthContext,
  oracleAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigDecimal> {
  const block = await getChainBlockAtTimestamp(
    ctx,
    deployedChainId,
    targetTimestamp,
  );
  const oracle = getChainlinkOracleContract(deployedChainId, oracleAddress);
  const [priceRaw, priceDecimals] = await Promise.all([
    oracle.latestAnswer({
      blockTag: block,
    }),
    oracle.decimals({
      blockTag: block,
    }),
  ]);
  return priceRaw.scaleDown(priceDecimals);
}

/**
 * Retrieves the price from a Redstone oracle at a specified timestamp on a given Ethereum chain.
 *
 * This function estimates the block number at the target timestamp using `getChainBlockAtTimestamp`,
 * then queries the Redstone oracle contract for the latest answer and decimals at that block.
 * The raw price is scaled down by the decimals to return a normalized BigDecimal value.
 *
 * @param ctx - The Ethereum context containing chain and block information.
 * @param oracleAddress - The address of the Redstone oracle contract.
 * @param deployedChainId - The chain ID where the oracle is deployed (e.g., EthChainId.ETHEREUM). Defaults to Ethereum mainnet.
 * @param targetTimestamp - The date and time for which to retrieve the price. Defaults to the context's timestamp.
 * @returns A promise that resolves to the scaled price as a BigDecimal.
 * @throws {Error} If block estimation fails, contract calls fail (e.g., network errors or invalid responses), or scaling encounters issues. Errors from `getChainBlockAtTimestamp` or contract interactions are propagated.
 *
 * @example
 * // Example 1: Get the Redstone ETH/USD price on Ethereum mainnet at a specific timestamp
 * const price = await getRedstonePrice(ctx, "0xabc...123", EthChainId.ETHEREUM, new Date("2024-01-01T00:00:00Z"));
 *
 * @example
 * // Example 2: Get the price on Swell mainnet at the current context timestamp (uses defaults)
 * const swellPrice = await getRedstonePrice(ctx, "0xdef...456", EthChainId.SWELL_MAINNET);
 *
 * @example
 * // Example 3: Get the price on Ethereum at the context timestamp (defaults to ctx.timestamp and EthChainId.ETHEREUM)
 * const ethPrice = await getRedstonePrice(ctx, "0xabc...123");
 */
export async function getRedstonePrice(
  ctx: EthContext,
  oracleAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigDecimal> {
  const block = await getChainBlockAtTimestamp(
    ctx,
    deployedChainId,
    targetTimestamp,
  );
  const redstoneOracle = getRedstoneOraclePriceFeedContract(
    deployedChainId,
    oracleAddress,
  );
  const [priceRaw, decimals] = await Promise.all([
    redstoneOracle.latestAnswer({
      blockTag: block,
    }),
    redstoneOracle.decimals({
      blockTag: block,
    }),
  ]);
  return priceRaw.scaleDown(decimals);
}

/**
 * Retrieves the instantaneous price from a Uniswap V3 pool's slot0 at a specified timestamp on a given Ethereum chain.
 *
 * This function estimates the block number at the target timestamp using `getChainBlockAtTimestamp`,
 * then queries the Uniswap V3 pool contract for slot0 data at that block. It extracts the current tick
 * and converts it to a Price object using `tickToPrice` from the Uniswap V3 SDK.
 *
 * Note: This provides the spot price based on the current tick, not a time-weighted average price (TWAP).
 * For TWAP calculations, refer to the Uniswap documentation on using V3 pools as oracles.
 * Reference: https://docs.uniswap.org/sdk/v3/guides/advanced/price-oracle
 *
 * @param poolAddress - The address of the Uniswap V3 pool contract.
 * @param token0 - The first token in the pool (e.g., Token object for the base asset).
 * @param token1 - The second token in the pool (e.g., Token object for the quote asset).
 * @param ctx - The Ethereum context containing chain and block information.
 * @param deployedChainId - The chain ID where the pool is deployed (e.g., EthChainId.ETHEREUM). Defaults to Ethereum mainnet.
 * @param targetTimestamp - The date and time for which to retrieve the price. Defaults to the context's timestamp.
 * @returns A promise that resolves to the Price object representing the spot price (token0 per token1).
 * @throws {Error} If block estimation fails, contract calls fail (e.g., network errors or invalid responses), or tick-to-price conversion encounters issues. Errors from `getChainBlockAtTimestamp` or contract interactions are propagated.
 *
 * @example
 * // Example 1: Get the spot price for ETH/USDC on Ethereum mainnet at a specific timestamp
 * const token0 = new Token(EthChainId.ETHEREUM, "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", 18, "WETH"); // WETH
 * const token1 = new Token(EthChainId.ETHEREUM, "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", 6, "USDC"); // USDC
 * const price = await getSlot0Price("0x88e6A0c2dDD26FEEb64F039a2c41296FcB3f5640", token0, token1, ctx, EthChainId.ETHEREUM, new Date("2024-01-01T00:00:00Z"));
 *
 * @example
 * // Example 2: Get the spot price on Swell mainnet at the current context timestamp (uses defaults)
 * const swellPrice = await getSlot0Price("0x123...abc", token0, token1, ctx, EthChainId.SWELL_MAINNET);
 *
 * @example
 * // Example 3: Get the spot price on Ethereum at the context timestamp (defaults to ctx.timestamp and EthChainId.ETHEREUM)
 * const ethPrice = await getSlot0Price("0x88e6A0c2dDD26FEEb64F039a2c41296FcB3f5640", token0, token1, ctx);
 */
export async function getSlot0Price(
  poolAddress: string,
  token0: Token,
  token1: Token,
  ctx: EthContext,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
): Promise<Price<Token, Token>> {
  const block = await getChainBlockAtTimestamp(
    ctx,
    deployedChainId,
    targetTimestamp,
  );
  const uniV3Pool = getUniswapV3PoolContract(deployedChainId, poolAddress);
  const slot0 = await uniV3Pool.slot0({
    blockTag: block,
  });
  const currentTick = slot0.tick;
  const price = tickToPrice(token0, token1, Number(currentTick));
  return price;
}

/**
 * Retrieves the oracle price from a Curve stable swap pool at a specified timestamp on a given Ethereum chain.
 *
 * This function estimates the block number at the target timestamp using `getChainBlockAtTimestamp`,
 * then queries the Curve stable swap contract for the price_oracle value at that block.
 * The returned value is a BigInt representing the raw oracle price (interpretation depends on the specific Curve pool).
 *
 * @param ctx - The Ethereum context containing chain and block information.
 * @param poolAddress - The address of the Curve stable swap pool contract.
 * @param deployedChainId - The chain ID where the pool is deployed (e.g., EthChainId.ETHEREUM). Defaults to Ethereum mainnet.
 * @param targetTimestamp - The date and time for which to retrieve the price. Defaults to the context's timestamp.
 * @returns A promise that resolves to the raw oracle price as a BigInt.
 * @throws {Error} If block estimation fails or contract calls fail (e.g., network errors or invalid responses). Errors from `getChainBlockAtTimestamp` or contract interactions are propagated.
 *
 * @example
 * // Example 1: Get the Curve oracle price for a pool on Ethereum mainnet at a specific timestamp
 * const price = await getCurveOraclePrice(ctx, "0xbEbc44782C7dB0a1A60Cb6fe97d0b483032FF1C7", EthChainId.ETHEREUM, new Date("2024-01-01T00:00:00Z"));
 *
 * @example
 * // Example 2: Get the price on Swell mainnet at the current context timestamp (uses defaults)
 * const swellPrice = await getCurveOraclePrice(ctx, "0x123...abc", EthChainId.SWELL_MAINNET);
 *
 * @example
 * // Example 3: Get the price on Ethereum at the context timestamp (defaults to ctx.timestamp and EthChainId.ETHEREUM)
 * const ethPrice = await getCurveOraclePrice(ctx, "0xbEbc44782C7dB0a1A60Cb6fe97d0b483032FF1C7");
 */
export async function getCurveOraclePrice(
  ctx: EthContext,
  poolAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigInt> {
  const block = await getChainBlockAtTimestamp(
    ctx,
    deployedChainId,
    targetTimestamp,
  );
  const pool = getCurveStableSwapContract(deployedChainId, poolAddress);
  const oraclePrice = await pool.price_oracle({
    blockTag: block,
  });
  return oraclePrice;
}

/**
 * Retrieves and scales the rate from a contract with a `getRate` method at a specific timestamp/block.
 *
 * This function is generic and can be used with any contract (e.g., Balancer, EarnAccountant, etc.)
 * that exposes a `getRate()` function and whose address is provided as `rateProvider`.
 * The function will:
 *   1. Look up the correct block number given the desired timestamp and chain.
 *   2. Query the contract's `getRate()` function at that block.
 *   3. Scale down the raw result by the specified number of decimals.
 *
 * @param ctx - Ethereum context for RPC and block estimation.
 * @param rateProvider - The address of any contract exposing `getRate()`.
 * @param decimals - The number of decimals for scaling the return value (default: 18).
 * @param deployedChainId - The chain ID where the contract is deployed (default: Ethereum mainnet).
 * @param targetTimestamp - The timestamp for which to fetch the rate (default: current context timestamp).
 * @returns A Promise resolving to the rate (as a BigDecimal), appropriately scaled.
 *
 * @throws {Error} If block estimation fails, contract call fails, or scaling encounters issues.
 *
 * @example
 * // Fetch rate from a Balancer or EarnAccountant provider
 * const rate = await getRate(ctx, "0x...rateProvider", 18);
 *
 * @example
 * // Use with a custom decimals and on a different chain
 * const rate = await getRate(ctx, "0x...rateProvider", 6, EthChainId.OPTIMISM);
 */
export async function getRate(
  ctx: EthContext,
  rateProvider: string,
  decimals: number = 18,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigDecimal> {
  const block = await getChainBlockAtTimestamp(
    ctx,
    deployedChainId,
    targetTimestamp,
  );
  const rateProviderContract = getBalancerRateProviderContract(
    deployedChainId,
    rateProvider,
  );
  const rate = await rateProviderContract.getRate({
    blockTag: block,
  });
  return rate.scaleDown(decimals);
}

/**
 * Calculates the annualized percentage rate (APR) from a rate provider contract (e.g., Balancer)
 * by comparing the current rate to the rate 7 days ago.
 *
 * If rateProvider fails (e.g., contract is upgraded/migrated), will attempt to use oldRateProvider.
 *
 * @param ctx - The Ethereum context (for block/timestamp lookup)
 * @param rateProvider - The address of the (primary) contract exposing getRate()
 * @param decimals - Number of decimals to scale returned values by (default: 18)
 * @param oldRateProvider - Optional backup contract address, used as rescue fallback
 * @param deployedChainId - Which chain to use (default: Ethereum)
 * @param targetTimestamp - Date for "now" (default: ctx timestamp)
 * @returns The computed APR as a percentage (e.g., 3.45 = 3.45%)
 */
export async function getBalancerRateApr(
  ctx: EthContext,
  rateProvider: string,
  decimals: number = 18,
  oldRateProvider: string = rateProvider,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigDecimal> {
  // Current block ("now")
  const blockNow = await getChainBlockAtTimestamp(
    ctx,
    deployedChainId,
    targetTimestamp,
  );

  // Seven days (50400 Ethereum blocks) ago
  const blocksPerDay = 7200; // 12s blocks; adjust if chain is not Ethereum
  const block7daysAgo = blockNow - 7 * blocksPerDay;

  // Helper to "try primary, then fallback" fetch for a given block
  async function tryGetRate(blockTag: number): Promise<bigint> {
    try {
      // Try primary provider at this block
      return await getBalancerRateProviderContract(
        deployedChainId,
        rateProvider,
      ).getRate({ blockTag });
    } catch {
      if (oldRateProvider && oldRateProvider !== rateProvider) {
        try {
          // Try old/fallback provider at this block
          return await getBalancerRateProviderContract(
            deployedChainId,
            oldRateProvider,
          ).getRate({ blockTag });
        } catch {
          return 0n;
        }
      }
      return 0n;
    }
  }

  // Get both rates in parallel (current and 7 days ago)
  const [currentRaw, pastRaw] = await Promise.all([
    tryGetRate(blockNow),
    tryGetRate(block7daysAgo),
  ]);

  // If past rate is zero, APR is zero or undefined
  if (pastRaw === 0n) return BigDecimal(0);

  // Actual APR math from rate difference over 7 days, annualized
  const rateDiff = currentRaw - pastRaw;
  const apr = rateDiff
    .scaleDown(decimals)
    .times(365 * 100)
    .div(7); // Annualize over 7 days

  return apr;
}

/**
 * Retrieves the price from a feed aggregator contract at a specific timestamp and chain.
 *
 * @param ctx - The Ethereum context containing provider and timestamp information.
 * @param oracleAddress - The address of the feed aggregator oracle contract.
 * @param deployedChainId - The chain ID where the oracle is deployed. Defaults to Ethereum mainnet.
 * @param targetTimestamp - The timestamp for which to fetch the price. Defaults to the context's timestamp.
 * @returns A promise that resolves to the price as a `BigDecimal`, scaled down according to the aggregator's decimals.
 *
 * @throws Will throw if unable to fetch the block or aggregator data.
 */
export async function getFeedAggregatorPrice(
  ctx: EthContext,
  oracleAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigDecimal> {
  const block = await getChainBlockAtTimestamp(
    ctx,
    deployedChainId,
    targetTimestamp,
  );
  const feedAggregator = getAggregatorFeedContract(
    deployedChainId,
    oracleAddress,
  );
  const [latestRound, decimals] = await Promise.all([
    feedAggregator.latestRoundData({
      blockTag: block,
    }),
    feedAggregator.decimals({
      blockTag: block,
    }),
  ]);
  const priceRaw = latestRound.answer;
  return priceRaw.scaleDown(decimals);
}

/**
 * Retrieves the price of an ERC4626 vault at a specified timestamp on a given Ethereum chain.
 *
 * This function estimates the block number at the target timestamp using `getChainBlockAtTimestamp`,
 * then queries the ERC4626 vault contract for the share price by converting 10^decimals shares to assets
 * at that block. The raw share price is scaled down by the vault's decimals to return a normalized BigDecimal value.
 *
 * @param ctx - The Ethereum context containing chain and block information.
 * @param vaultAddress - The address of the ERC4626 vault contract.
 * @param deployedChainId - The chain ID where the vault is deployed (e.g., EthChainId.ETHEREUM). Defaults to Ethereum mainnet.
 * @param targetTimestamp - The date and time for which to retrieve the price. Defaults to the context's timestamp.
 * @returns A promise that resolves to the scaled price as a BigDecimal.
 * @throws {Error} If block estimation fails, contract calls fail (e.g., network errors or invalid responses), or scaling encounters issues. Errors from `getChainBlockAtTimestamp` or contract interactions are propagated.
 *
 * @example
 * // Example 1: Get the ERC4626 vault price on Ethereum mainnet at a specific timestamp
 * const price = await getERC4626Price(ctx, "0xVaultAddress", EthChainId.ETHEREUM, new Date("2024-01-01T00:00:00Z"));
 *
 * @example
 * // Example 2: Get the price on Swell mainnet at the current context timestamp (uses defaults)
 * const swellPrice = await getERC4626Price(ctx, "0xVaultAddress", EthChainId.SWELL_MAINNET);
 *
 * @example
 * // Example 3: Get the price on Ethereum at the context timestamp (defaults to ctx.timestamp and EthChainId.ETHEREUM)
 * const ethPrice = await getERC4626Price(ctx, "0xVaultAddress");
 */
export async function getERC4626Price(
  ctx: EthContext,
  vaultAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
  decimalsOverride?: bigint,
): Promise<BigDecimal> {
  const block = await getChainBlockAtTimestamp(
    ctx,
    deployedChainId,
    targetTimestamp,
  );
  const vault = getERC4626Contract(deployedChainId, vaultAddress);
  const erc20Vault = getERC20Contract(deployedChainId, vaultAddress);
  const decimals = decimalsOverride
    ? decimalsOverride
    : await erc20Vault.decimals({
        blockTag: block,
      });
  const sharePrice = await vault.convertToAssets(10n ** decimals, {
    blockTag: block,
  });
  return sharePrice.scaleDown(decimals);
}
