import { EthContext } from "@sentio/sdk/eth";
import { HourPoolFeeState, ProtocolState } from "./schema/schema.js";
import { MissingStateError } from "./error.js";
import { BigDecimal } from "@sentio/sdk";
import { tickToPrice } from "@uniswap/v3-sdk";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { SingleAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";

const config = configs[deploymentID];

function extractAprValue(apr: number | [number, number]): number {
  return Array.isArray(apr) ? apr[0] : apr;
}

export async function updatePoolState(
  ctx: EthContext,
  liquidityDelta: bigint,
  amount0Delta: bigint,
  amount1Delta: bigint,
  newActiveTick: bigint,
  newsqrtPriceX96: bigint,
  triggerEvent: string,
): Promise<[ProtocolState, ProtocolState]> {
  const prevState = await getCurrentState(ctx);
  const [prevBalance0, prevBalance1, prevLiquidity, activeTick, sqrtPriceX96] =
    [
      prevState.balance0,
      prevState.balance1,
      prevState.liquidity,
      prevState.activeTick,
      prevState.sqrtPriceX96,
    ];

  const tokens = [config.token0, config.token1];
  const tokenPrices = await getTokenExchangeRates(ctx);
  const tokenAprs = await getTokenAprs(ctx);
  const tokenAprOutputs: SingleAprOutput[] = tokenAprs
    .map((tokenApr, i) => {
      const metadata: AprMetaDataId =
        i === 0 ? (config.token0.symbol ?? "") : (config.token1.symbol ?? "");
      return {
        aprType: "SINGLE" as const,
        aprMetadata: metadata,
        apr: bigD2Num(tokenApr),
      };
    })
    .filter((item) => item.apr !== 0);

  const newBalance0 = prevBalance0.plus(
    amount0Delta.scaleDown(config.token0.decimals),
  );
  const newBalance1 = prevBalance1.plus(
    amount1Delta.scaleDown(config.token1.decimals),
  );

  const tokenBalances = [newBalance0, newBalance1];

  let usdTvl = BigDecimal(0);
  const supplyBreakdown: BalanceOutput[] = tokens.map((token, i) => {
    const tokenPrice = tokenPrices[i];
    const tokenBalance = tokenBalances[i];
    const usd = tokenBalance.times(tokenPrice);

    usdTvl = usdTvl.plus(usd);

    return {
      token: token.address,
      symbol: token.symbol ?? "",
      native: tokenBalance,
      usd,
    };
  });

  const last24HourFeesUSD = await get24HourFees(ctx);
  const dexApr = last24HourFeesUSD.div(usdTvl).times(365 * 100);
  const DexAprOutput: SingleAprOutput = {
    aprType: "SINGLE",
    aprMetadata: AprMetaDataId.kitten_dex,
    apr: dexApr.decimalPlaces(4).toNumber(),
  };
  const aprs = [DexAprOutput, ...tokenAprOutputs];
  const totalApr = sumAprOutputArray(aprs);
  const rateLastUpdatedAt = BigInt(ctx.timestamp.getTime());

  const stateApr = extractAprValue(totalApr.apr);
  const newState = new ProtocolState({
    id: "latest",
    liquidity:
      triggerEvent === "Swap" ? liquidityDelta : prevLiquidity + liquidityDelta,
    balance0: newBalance0,
    balance1: newBalance1,
    activeTick: triggerEvent === "Swap" ? newActiveTick : activeTick,
    sqrtPriceX96: triggerEvent === "Swap" ? newsqrtPriceX96 : sqrtPriceX96,
    token0Price: tokenPrices[0],
    token1Price: tokenPrices[1],
    swapApr: BigDecimal(stateApr),
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    liquidity: newState.liquidity,
    token0balance: newState.balance0,
    token1balance: newState.balance1,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    supplyUsd: usdTvl,
    aprBreakdown: JSON.stringify(aprs),
    aprTotal: JSON.stringify(totalApr),
    rateLastUpdatedAt,
    dailyFeesUSD: last24HourFeesUSD,
    activeTick: newState.activeTick,
    sqrtPriceX96: newState.sqrtPriceX96,
    price: BigDecimal(
      tickToPrice(
        config.token0,
        config.token1,
        Number(newState.activeTick),
      ).toSignificant(6),
    ),
    prevActiveTick: prevState.activeTick,
    prevSqrtPriceX96: prevState.sqrtPriceX96,
    prevPrice: BigDecimal(
      tickToPrice(
        config.token0,
        config.token1,
        Number(prevState.activeTick),
      ).toSignificant(6),
    ),
  });

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: deploymentID,
    vaultType: "Uniswap V3",
    vaultName: config.name,
    vaultAddress: config.poolAddress,
    oracleAddress: config.poolAddress,
    eventName: triggerEvent,
    lastUpdatedAt: rateLastUpdatedAt,
    lastApr: totalApr.apr,
    lastRate: 1, // TODO: add rate calculation for uniswap v3
    supply: newState.liquidity,
    usdSupply: usdTvl,
    aprBreakdown: JSON.stringify(aprs),
    aprTotal: JSON.stringify(totalApr),
  });

  await ctx.store.upsert(newState);
  return [prevState, newState];
}

export async function getCurrentState(ctx: EthContext): Promise<ProtocolState> {
  const currentState = await ctx.store.get(ProtocolState, "latest");
  if (!currentState) {
    throw new MissingStateError(ctx);
  }
  return currentState;
}

async function get24HourFees(ctx: EthContext): Promise<BigDecimal> {
  const currentHour = BigInt(ctx.timestamp.getTime()) / (60n * 60n * 1000n);
  const hour24Hours = currentHour - 24n;
  const last24HourFeeStates = await ctx.store.list(HourPoolFeeState, [
    { field: "hour", op: ">=", value: hour24Hours },
  ]);

  const last24HourSwapFees = last24HourFeeStates.reduce((sum, feeState) => {
    return sum.plus(feeState.feesUsd);
  }, BigDecimal(0));

  return last24HourSwapFees;
}

export async function getTokenExchangeRates(
  ctx: EthContext,
): Promise<[BigDecimal, BigDecimal]> {
  const tokenPrices = await Promise.all([
    getUsdExchangeRate(ctx, config.token0.address),
    getUsdExchangeRate(ctx, config.token1.address),
  ]);
  return tokenPrices;
}

async function getTokenAprs(
  ctx: EthContext,
): Promise<[BigDecimal, BigDecimal]> {
  const tokenAprs = await Promise.all([
    getAPR(ctx, config.token0),
    getAPR(ctx, config.token1),
  ]);
  return tokenAprs;
}
