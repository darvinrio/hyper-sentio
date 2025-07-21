import { EthChainId, EthContext, getProvider } from "@sentio/sdk/eth";
import { estimateBlockNumberAtDate } from "@sentio/sdk/utils";
import { BigDecimal } from "@sentio/sdk";
import { Price, Token } from "@uniswap/sdk-core";

import { getChainlinkOracleContract } from "./types/eth/chainlinkoracle.js";
import { getUniswapV3PoolContract } from "./types/eth/uniswapv3pool.js";

import { Blocks } from "./types.js";
import {
  CHAINLINK_ORACLES,
  EARN_ACCOUNTANTS,
  MAINNET_TOKEN_ADDRESSES,
  MAINNET_TOKENS,
  SWELLCHAIN_TOKEN_ADDRESSES,
  SYMBIOTIC_CONSTANTS,
  UNISWAP_V3_POOLS,
} from "./constants.js";
import { tickToPrice } from "@uniswap/v3-sdk";
import { getAeraVaultV2Contract } from "./types/eth/aeravaultv2.js";
import { getYearnV3VaultContract } from "./types/eth/yearnv3vault.js";
import { getRedstoneOraclePriceFeedContract } from "./types/eth/redstoneoraclepricefeed.js";
import { getCurveStableSwapContractOnContext } from "./types/eth/curvestableswap.js";
import { getBalancerRateProviderContract } from "./types/eth/balancerrateprovider.js";

/**
 * Retrieves the block number for a specified Ethereum chain at a given timestamp.
 *
 * If the target chain matches the current context and the timestamps are within the specified tolerance,
 * it short-circuits and returns the context's block number for efficiency.
 * Otherwise, it estimates the block number at the specified timestamp using a provider.
 *
 * @param ctx - The Ethereum context containing chain and block information.
 * @param targetChain - The chain ID of the target Ethereum network (e.g., EthChainId.ETHEREUM).
 * @param targetTimestamp - The date and time for which to estimate the block number. Defaults to the context's timestamp.
 * @param startBlock - The block number to start the estimation from (useful for optimization). Defaults to 0.
 * @param timestampTolerance - Tolerance in milliseconds for considering timestamps equal (e.g., for minor rounding differences). Defaults to 1000 (1 second).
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
 * // Example 4: Use a tolerance matching Ethereum's ~12-second block time for approximate timestamp matches
 * const approxTimestamp = new Date(ctx.timestamp.getTime() + 6000); // 6 seconds off from context timestamp
 * const blockNumber = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM, approxTimestamp, 0, 12000);
 */
export async function getChainBlockAtTimestamp(
  ctx: EthContext,
  targetChain: EthChainId,
  targetTimestamp: Date = ctx.timestamp,
  startBlock: number = 0,
  timestampTolerance: number = 1000 // 1 second in milliseconds
): Promise<number> {
  if (ctx.chainId === targetChain && Math.abs(ctx.timestamp.getTime() - targetTimestamp.getTime()) < timestampTolerance) {
    return ctx.blockNumber;
  }
  const provider = getProvider(targetChain);
  const block = await estimateBlockNumberAtDate(
    provider,
    targetTimestamp,
    startBlock,
  );
  if (block === undefined) {
    throw new Error(
      `Failed to estimate block number for chain ${targetChain} at timestamp ${targetTimestamp.toISOString()} ` +
      `(started from block ${startBlock}). ` +
      `Current context: chain ${ctx.chainId}, block ${ctx.blockNumber}, tx ${ctx.transactionHash || 'none'}`
    );
  }
  return block;
}


export async function getChainlinkPrice(
  ctx: EthContext,
  oracleAddress: string,
  chainId: EthChainId = EthChainId.ETHEREUM,
): Promise<BigDecimal> {
  const blocks = await getBlock(ctx);
  const oracle = getChainlinkOracleContract(chainId, oracleAddress);

  const [priceRaw, priceDecimals] = await Promise.all([
    oracle.latestAnswer({
      blockTag: blocks.ethereum,
    }),
    oracle.decimals({
      blockTag: blocks.ethereum,
    }),
  ]);

  return priceRaw.scaleDown(priceDecimals);
}

export async function getRedstonePrice(
  ctx: EthContext,
  oracleAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
): Promise<BigDecimal> {
  const block = await getChainBlockAtTimestamp(ctx, deployedChainId);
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

export async function getVeloUsdPrice(ctx: EthContext): Promise<BigDecimal> {
  const optProvider = getProvider(EthChainId.OPTIMISM);
  const block = await estimateBlockNumberAtDate(optProvider, ctx.timestamp);
  const veloOracle = getRedstoneOraclePriceFeedContract(
    EthChainId.OPTIMISM,
    CHAINLINK_ORACLES.VELO_USD,
  );
  const [priceRaw, decimals] = await Promise.all([
    veloOracle.latestAnswer({
      blockTag: block,
    }),
    veloOracle.decimals({
      blockTag: block,
    }),
  ]);
  return priceRaw.scaleDown(decimals);
}

export async function getUsdPrice(
  ctx: EthContext,
  token: "BTC" | "ETH" | "SWELL" | "VELO",
): Promise<BigDecimal> {
  if (["BTC", "ETH"].includes(token)) {
    const oracleAddress =
      token === "BTC" ? CHAINLINK_ORACLES.BTC_USD : CHAINLINK_ORACLES.ETH_USD;
    return getChainlinkPrice(ctx, oracleAddress);
  }
  if (token === "SWELL") {
    let swellEthPrice;
    try {
      swellEthPrice = await getEthPrice(ctx, "SWELL");
    } catch (error) {
      console.error("Error fetching SWELL/ETH rate:", error);
      swellEthPrice = BigDecimal(0.000012);
    }
    const ETHPrice = await getUsdPrice(ctx, "ETH");
    return swellEthPrice.multipliedBy(ETHPrice);
  }
  if (token === "VELO") {
    const veloUsdPrice = await getVeloUsdPrice(ctx);
    return veloUsdPrice;
  }
  return BigDecimal(0);
}

export async function getEthPrice(
  ctx: EthContext,
  token: "BTC" | "ETH" | "SWELL" | "VELO",
): Promise<BigDecimal> {
  if (token === "ETH") {
    return BigDecimal(1);
  }
  if (["BTC"].includes(token)) {
    const oracleAddress = CHAINLINK_ORACLES.BTC_ETH;
    return getChainlinkPrice(ctx, oracleAddress);
  }
  if (token === "SWELL") {
    let swellEthPrice;
    try {
      swellEthPrice = await getSlot0Price(
        UNISWAP_V3_POOLS.SWELL_ETH,
        MAINNET_TOKENS.SWELL,
        MAINNET_TOKENS.WETH,
        ctx,
      );
      swellEthPrice = BigDecimal(swellEthPrice.toSignificant(6));
    } catch (error) {
      console.error("Error fetching SWELL/ETH rate:", error);
      swellEthPrice = BigDecimal(0.000012);
    }
    return swellEthPrice;
  }
  if (token === "VELO") {
    const veloUsdPrice = await getVeloUsdPrice(ctx);
    const ETHPrice = await getUsdPrice(ctx, "ETH");
    return veloUsdPrice.div(ETHPrice);
  }
  return BigDecimal(0);
}

// ref: https://docs.uniswap.org/sdk/v3/guides/advanced/price-oracle
export async function getSlot0Price(
  poolAddress: string,
  token0: Token,
  token1: Token,
  ctx: EthContext,
): Promise<Price<Token, Token>> {
  const blocks = await getBlock(ctx);
  const uniV3Pool = getUniswapV3PoolContract(EthChainId.ETHEREUM, poolAddress);
  const slot0 = await uniV3Pool.slot0({
    blockTag: blocks.ethereum,
  });
  const currentTick = slot0.tick;

  const price = tickToPrice(token0, token1, Number(currentTick));

  return price;
}

export function getSymbioticDeployment(
  token: string,
): [number, string[], string, string, string] {
  const swBTCTokens = [
    MAINNET_TOKEN_ADDRESSES.SWBTC,
    SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
  ];
  const startBlock = swBTCTokens.includes(token)
    ? SYMBIOTIC_CONSTANTS.DC_WBTC_START_BLOCK
    : SYMBIOTIC_CONSTANTS.DC_SWELL_START_BLOCK;
  const strategies = swBTCTokens.includes(token)
    ? [
        SYMBIOTIC_CONSTANTS.DC_WBTC_CONTRACT,
        "0x2a6a2BeEBF6d65E03246087a41812DB1C5c0caF8",
      ]
    : [
        SYMBIOTIC_CONSTANTS.DC_SWELL_CONTRACT,
        "0x69Dda92Dd42040C1290a7870B9fC1dC05E41836a",
      ];
  const DC_CONTRACT = swBTCTokens.includes(token)
    ? SYMBIOTIC_CONSTANTS.DC_WBTC_CONTRACT
    : SYMBIOTIC_CONSTANTS.DC_SWELL_CONTRACT;
  const AERA_VAULT_CONTRACT = swBTCTokens.includes(token)
    ? SYMBIOTIC_CONSTANTS.WBTC_AERA_VAULT_CONTRACT
    : SYMBIOTIC_CONSTANTS.SWELL_AERA_VAULT_CONTRACT;
  const VAULT = swBTCTokens.includes(token)
    ? MAINNET_TOKEN_ADDRESSES.SWBTC
    : MAINNET_TOKEN_ADDRESSES.RSWELL;

  return [
    startBlock as number,
    strategies as string[],
    DC_CONTRACT as string,
    AERA_VAULT_CONTRACT as string,
    VAULT,
  ];
}

export async function getSymbioticExposure(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal> {
  const blocks = await getBlock(ctx);
  const [
    startBlock,
    strategies,
    DC_CONTRACT,
    AERA_VAULT_CONTRACT,
    VAULT_CONTRACT,
  ] = getSymbioticDeployment(token);
  if (blocks.ethereum < startBlock) {
    return BigDecimal(0);
  }
  const AERA = getAeraVaultV2Contract(EthChainId.ETHEREUM, AERA_VAULT_CONTRACT);
  const VAULT = getYearnV3VaultContract(EthChainId.ETHEREUM, VAULT_CONTRACT);

  const Supply = await VAULT.totalSupply({
    blockTag: blocks.ethereum,
  });
  const aeraHoldings = await AERA.holdings({
    blockTag: blocks.ethereum,
  });
  const symbioticExposure = aeraHoldings.reduce((sum, holding) => {
    return strategies.includes(holding.asset) ? sum + holding.value : sum;
  }, BigInt(0));

  return BigDecimal(symbioticExposure.toString()).div(
    BigDecimal(Supply.toString()),
  );
}

export async function getCurveOraclePrice(
  ctx: EthContext,
  poolAddress: string,
): Promise<BigInt> {
  const pool = getCurveStableSwapContractOnContext(ctx, poolAddress);
  const oraclePrice = await pool.price_oracle();
  return oraclePrice;
}

export async function getBalancerRateApr(
  ctx: EthContext,
  rateProvider: string,
  decimals: number = 18,
  oldRateProvider: string = rateProvider,
): Promise<BigDecimal> {
  const blocks = await getBlock(ctx);
  const rateProviderContract = getBalancerRateProviderContract(
    EthChainId.ETHEREUM,
    rateProvider,
  );

  const oldRateProviderContract =
    oldRateProvider !== rateProvider
      ? getBalancerRateProviderContract(EthChainId.ETHEREUM, oldRateProvider)
      : rateProviderContract;

  const [currentRate, rate7daysAgo] = await Promise.all([
    rateProviderContract
      .getRate({
        blockTag: blocks.ethereum,
      })
      .catch(() =>
        oldRateProviderContract
          .getRate({
            blockTag: blocks.ethereum,
          })
          .catch(() => 0n),
      ),

    rateProviderContract
      .getRate({
        blockTag: blocks.ethereum - 50400,
      })
      .catch(() =>
        oldRateProviderContract
          .getRate({
            blockTag: blocks.ethereum - 50400,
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
): Promise<BigDecimal> {
  const blocks = await getBlock(ctx);
  const [accountant, decimals, underlying]: [string, number, "BTC" | "ETH"] = [
    MAINNET_TOKEN_ADDRESSES.EARNBTC,
  ].includes(token)
    ? [EARN_ACCOUNTANTS.EARNBTC, 8, "BTC"]
    : [EARN_ACCOUNTANTS.EARNETH, 18, "ETH"];

  const earnPrice = await getBalancerRateProviderContract(
    EthChainId.ETHEREUM,
    accountant,
  ).getRate({ blockTag: blocks.ethereum });
  const underlyingPrice = await getUsdPrice(ctx, underlying);
  return earnPrice.scaleDown(decimals).multipliedBy(underlyingPrice);
}
