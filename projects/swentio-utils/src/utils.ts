import { EthChainId, EthContext, getProvider } from "@sentio/sdk/eth";
import { estimateBlockNumberAtDate } from "@sentio/sdk/utils";
import { BigDecimal } from "@sentio/sdk";
import { Price, Token } from "@uniswap/sdk-core";

import { getChainlinkOracleContract } from "./types/eth/chainlinkoracle.js";
import { getUniswapV3PoolContract } from "./types/eth/uniswapv3pool.js";

import {
  CHAINLINK_ORACLES,
  EARN_ACCOUNTANTS,
  MAINNET_TOKEN_ADDRESSES,
  MAINNET_TOKENS,
  UNISWAP_V3_POOLS,
} from "./constants.js";
import { tickToPrice } from "@uniswap/v3-sdk";
import { getRedstoneOraclePriceFeedContract } from "./types/eth/redstoneoraclepricefeed.js";
import { getCurveStableSwapContract } from "./types/eth/curvestableswap.js";
import { getBalancerRateProviderContract } from "./types/eth/balancerrateprovider.js";
import { FallthroughError } from "./error.js";

/**
 * Retrieves the block number for a specified Ethereum chain at a given timestamp.
 *
 * If the target chain matches the current context and the timestamps are within the specified tolerance,
 * it short-circuits and returns the context's block number for efficiency.
 * Otherwise, it estimates the block number at the specified timestamp using a provider.
 *
 * @param ctx - The Ethereum context containing chain and block information.
 * @param targetChainId - The chain ID of the target Ethereum network (e.g., EthChainId.ETHEREUM).
 * @param targetTimestamp - The date and time for which to estimate the block number. Defaults to the context's timestamp.
 * @param startBlock - The block number to start the estimation from (useful for optimization). Defaults to 0.
 * @param timestampTolerance - Tolerance in milliseconds for considering timestamps equal (e.g., for minor rounding differences). Defaults to 12000 (12 seconds) if the context chain is Ethereum mainnet, or 1000 (1 second) otherwise.
 * @returns A promise that resolves to the estimated block number at the specified timestamp on the target chain.
 * @throws {Error} If block estimation fails (e.g., undefined result from provider) or a network error occurs. The error includes details like the target chain, timestamp, start block, and current context for debugging.
 *
 * @example
 * // Example 1: Get the block number for Ethereum mainnet at a specific date
 * const blockNumber = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM, new Date("2024-01-01T00:00:00Z"));
 *
 * @example
 * // Example 2: Get the block number for Swell mainnet at the current context timestamp (uses default)
 * const swellBlock = await getChainBlockAtTimestamp(ctx, EthChainId.SWELL_MAINNET);
 *
 * @example
 * // Example 3: Start estimation from a known block for faster results
 * const blockNumber = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM, new Date(), 10000000);
 *
 * @example
 * // Example 4: Use the default tolerance matching Ethereum's ~12-second block time for approximate timestamp matches (assuming context chain is Ethereum)
 * const approxTimestamp = new Date(ctx.timestamp.getTime() + 6000); // 6 seconds off from context timestamp
 * const blockNumber = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM, approxTimestamp, 0); // Tolerance defaults to 12000
 */
export async function getChainBlockAtTimestamp(
  ctx: EthContext,
  targetChainId: EthChainId,
  targetTimestamp: Date = ctx.timestamp,
  startBlock: number = 0,
  timestampTolerance: number = ctx.chainId === EthChainId.ETHEREUM
    ? 12000
    : 1000, // 1 second in milliseconds
): Promise<number> {
  if (
    ctx.chainId === targetChainId &&
    Math.abs(ctx.timestamp.getTime() - targetTimestamp.getTime()) <
      timestampTolerance
  ) {
    return ctx.blockNumber;
  }
  const provider = getProvider(targetChainId);
  const block = await estimateBlockNumberAtDate(
    provider,
    targetTimestamp,
    startBlock,
  );
  if (block === undefined) {
    throw new Error(
      `Failed to estimate block number for chain ${targetChainId} at timestamp ${targetTimestamp.toISOString()} ` +
        `(started from block ${startBlock}, with timestampTolerance ${timestampTolerance}). ` +
        `Current context: chain ${ctx.chainId}, block ${ctx.blockNumber}, tx ${ctx.transactionHash || "none"}`,
    );
  }
  return block;
}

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

export async function getUsdPrice(
  ctx: EthContext,
  token: "BTC" | "ETH" | "SWELL" | "VELO",
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigDecimal> {
  switch (token) {
    case "BTC":
    case "ETH": {
      const oracleAddress =
        token === "BTC" ? CHAINLINK_ORACLES.BTC_USD : CHAINLINK_ORACLES.ETH_USD;
      return getChainlinkPrice(
        ctx,
        oracleAddress,
        EthChainId.ETHEREUM,
        targetTimestamp,
      );
    }
    case "SWELL": {
      const [swellEthPrice, ethUsdPrice] = await Promise.all([
        getEthPrice(ctx, "SWELL", targetTimestamp),
        getUsdPrice(ctx, "ETH", targetTimestamp),
      ]);
      return swellEthPrice.multipliedBy(ethUsdPrice);
    }
    case "VELO": {
      const veloUsdPrice = await getRedstonePrice(
        ctx,
        CHAINLINK_ORACLES.VELO_USD,
        EthChainId.OPTIMISM,
        targetTimestamp,
      );
      return veloUsdPrice;
    }
    default: {
      // Exhaustive check: This should be unreachable if all cases are handled
      const exhaustiveCheck: never = token;
      throw new FallthroughError(
        ctx,
        `Input: ${exhaustiveCheck}`,
        `getUsdPrice`,
      );
    }
  }
}

export async function getEthPrice(
  ctx: EthContext,
  token: "BTC" | "ETH" | "SWELL" | "VELO",
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigDecimal> {
  if (token === "ETH") {
    return BigDecimal(1);
  }
  if (["BTC"].includes(token)) {
    const oracleAddress = CHAINLINK_ORACLES.BTC_ETH;
    return getChainlinkPrice(
      ctx,
      oracleAddress,
      EthChainId.ETHEREUM,
      targetTimestamp,
    );
  }
  if (token === "SWELL") {
    let swellEthPrice;
    try {
      swellEthPrice = await getSlot0Price(
        UNISWAP_V3_POOLS.SWELL_ETH,
        MAINNET_TOKENS.SWELL,
        MAINNET_TOKENS.WETH,
        ctx,
        EthChainId.ETHEREUM,
        targetTimestamp,
      );
      swellEthPrice = BigDecimal(swellEthPrice.toSignificant(6));
    } catch (error) {
      console.warn("Error fetching SWELL/ETH rate:", error);
      swellEthPrice = BigDecimal(0.000012);
    }
    return swellEthPrice;
  }
  if (token === "VELO") {
    const [veloUsdPrice, ethUsdPrice] = await Promise.all([
      getUsdPrice(ctx, "VELO", targetTimestamp),
      getUsdPrice(ctx, "ETH", targetTimestamp),
    ]);
    return veloUsdPrice.div(ethUsdPrice);
  }
  return BigDecimal(0);
}

// ref: https://docs.uniswap.org/sdk/v3/guides/advanced/price-oracle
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

export async function getBalancerRateApr(
  ctx: EthContext,
  rateProvider: string,
  decimals: number = 18,
  oldRateProvider: string = rateProvider,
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

  const oldRateProviderContract =
    oldRateProvider !== rateProvider
      ? getBalancerRateProviderContract(deployedChainId, oldRateProvider)
      : rateProviderContract;

  const [currentRate, rate7daysAgo] = await Promise.all([
    rateProviderContract
      .getRate({
        blockTag: block,
      })
      .catch(() =>
        oldRateProviderContract
          .getRate({
            blockTag: block,
          })
          .catch(() => 0n),
      ),

    rateProviderContract
      .getRate({
        blockTag: block - 50400,
      })
      .catch(() =>
        oldRateProviderContract
          .getRate({
            blockTag: block - 50400,
          })
          .catch(() => 0n),
      ),
  ]);

  const rateDiff = currentRate - rate7daysAgo;
  const timeDiff = 7; // days

  const apr =
    rate7daysAgo === 0n
      ? BigDecimal(0)
      : rateDiff
          .scaleDown(decimals)
          .times(365 * 100)
          .div(timeDiff);
  return apr;
}

export async function getEarnAssetUsdPrice(
  ctx: EthContext,
  token: string,
  targetTimestamp: Date = ctx.timestamp,
): Promise<BigDecimal> {
  const block = await getChainBlockAtTimestamp(
    ctx,
    EthChainId.ETHEREUM,
    targetTimestamp,
  );
  const [accountant, decimals, underlying]: [string, number, "BTC" | "ETH"] = [
    MAINNET_TOKEN_ADDRESSES.EARNBTC,
  ].includes(token)
    ? [EARN_ACCOUNTANTS.EARNBTC, 8, "BTC"]
    : [EARN_ACCOUNTANTS.EARNETH, 18, "ETH"];

  const earnPrice = await getBalancerRateProviderContract(
    EthChainId.ETHEREUM,
    accountant,
  ).getRate({ blockTag: block });
  const underlyingPrice = await getUsdPrice(ctx, underlying);
  return earnPrice.scaleDown(decimals).multipliedBy(underlyingPrice);
}
