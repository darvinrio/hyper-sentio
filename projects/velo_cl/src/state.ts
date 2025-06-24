import { EthContext } from "@sentio/sdk/eth";
import { PoolAprState, ProtocolState } from "./schema/schema.js";
import { MissingStateError } from "./error.js";
import { BigDecimal } from "@sentio/sdk";
import { tickToPrice } from "@uniswap/v3-sdk";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { apr, oracle, utils } from "@swell-network/swentio-utils";
import { AprOutput, BalanceOutput } from "./types.js";
import { getCLPoolContract } from "./types/eth/clpool.js";

const config = configs[deploymentID];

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

  const newState = new ProtocolState({
    id: "latest",
    liquidity:
      triggerEvent === "Swap" ? liquidityDelta : prevLiquidity + liquidityDelta,
    balance0: prevBalance0.plus(
      amount0Delta.scaleDown(config.token0.token.decimals),
    ),
    balance1: prevBalance1.plus(
      amount1Delta.scaleDown(config.token1.token.decimals),
    ),
    activeTick: triggerEvent === "Swap" ? newActiveTick : activeTick,
    sqrtPriceX96: triggerEvent === "Swap" ? newsqrtPriceX96 : sqrtPriceX96,
    token0Price: tokenPrices[0],
    token1Price: tokenPrices[1],
  });

  const tokenBalances = [newState.balance0, newState.balance1];

  let usdTvl = BigDecimal(0);
  const supplyBreakdown: BalanceOutput[] = tokens.map((token, i) => {
    const tokenPrice = tokenPrices[i];
    const tokenBalance = tokenBalances[i];
    const usd = tokenBalance.times(tokenPrice);

    usdTvl = usdTvl.plus(usd);

    return {
      token: token.token.address,
      symbol: token.token.symbol ?? "",
      native: tokenBalance,
      usd,
    };
  });

  const aprState = await getV3Aprs(ctx, newState, usdTvl, triggerEvent);
  const aprs = [
    {
      aprId: "supply",
      apr: aprState.apr,
    },
  ];
  const rateLastUpdatedAt = aprState.updatedAt;
  const dailyFeesUSD = aprState.fees0
    .times(newState.token0Price)
    .plus(aprState.fees1.times(newState.token1Price));

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    liquidity: newState.liquidity,
    token0balance: newState.balance0,
    token1balance: newState.balance1,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    supplyUsd: usdTvl,
    apr: JSON.stringify(aprs),
    rateLastUpdatedAt,
    dailyFeesUSD,
    activeTick: newState.activeTick,
    sqrtPriceX96: newState.sqrtPriceX96,
    price: BigDecimal(
      tickToPrice(
        config.token0.token,
        config.token1.token,
        Number(newState.activeTick),
      ).toSignificant(6),
    ),
    prevActiveTick: prevState.activeTick,
    prevSqrtPriceX96: prevState.sqrtPriceX96,
    prevPrice: BigDecimal(
      tickToPrice(
        config.token0.token,
        config.token1.token,
        Number(prevState.activeTick),
      ).toSignificant(6),
    ),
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

async function getV3Aprs(
  ctx: EthContext,
  currentState: ProtocolState,
  usdTvl: BigDecimal,
  triggerEvent: string,
): Promise<PoolAprState> {
  const prevAprState = await ctx.store.get(PoolAprState, "latest");
  const prevApr = prevAprState ? prevAprState.apr : BigDecimal(0);
  const timeNow = BigInt(ctx.timestamp.getTime());
  const timeThen = prevAprState ? prevAprState.updatedAt : timeNow;

  if (triggerEvent != "TimeInterval" && prevAprState) {
    return prevAprState;
  }

  // 24 hr APR
  const blockTime = 1;
  const currentBlock = ctx.blockNumber;
  const blocksIn24Hours = Math.round((24 * 60 * 60) / blockTime);
  const estStartBlock = currentBlock - 2 * blocksIn24Hours;
  const pastTime = ctx.timestamp.getTime() - 24 * 60 * 60 * 1000;
  const pastBlock = await utils.getChainBlockAtTimestamp(
    ctx,
    ctx.chainId,
    new Date(pastTime),
    estStartBlock,
  );
  const fees = await getFees(ctx, currentState, pastBlock);
  console.log(
    `fees 0: ${fees[0]} 1: ${fees[1]} at block: ${ctx.blockNumber}, past block: ${pastBlock}`,
  );

  const dailyFeesUSD = fees[0]
    .times(currentState.token0Price)
    .plus(fees[1].times(currentState.token1Price));
  const apr = dailyFeesUSD.div(usdTvl).times(365 * 100);

  const newAprState = new PoolAprState({
    id: "latest",
    apr: apr,
    updatedAt: timeNow,
    fees0: fees[0],
    fees1: fees[1],
  });
  await ctx.store.upsert(newAprState);

  return newAprState;
}

async function getFees(
  ctx: EthContext,
  currentState: ProtocolState,
  startBlock: number,
  endBlock: number = ctx.blockNumber,
) {
  const poolContract = getCLPoolContract(config.network, config.poolAddress);
  const currentLiquidity = currentState.liquidity;
  const currentSqrtPriceX96 = currentState.sqrtPriceX96;
  const [currentFeeGrowth0, currentFeeGrowth1, pastFeeGrowth0, pastFeeGrowth1] =
    await Promise.all([
      poolContract.feeGrowthGlobal0X128({ blockTag: endBlock }).catch(() => {
        return 0n;
      }),
      poolContract.feeGrowthGlobal1X128({ blockTag: endBlock }).catch(() => {
        return 0n;
      }),
      poolContract.feeGrowthGlobal0X128({ blockTag: startBlock }).catch(() => {
        return 0n;
      }),
      poolContract.feeGrowthGlobal1X128({ blockTag: startBlock }).catch(() => {
        return 0n;
      }),
    ]);

  // 2. CALCULATE FEE GROWTH DELTA
  const feeGrowth0Delta = currentFeeGrowth0 - pastFeeGrowth0;
  const feeGrowth1Delta = currentFeeGrowth1 - pastFeeGrowth1;

  // 3. CALCULATE TOTAL FEES COLLECTED IN 24H
  // The formula is: fees = fee_growth_delta * liquidity / 2^128
  const Q128 = 2n ** 128n;
  const feesToken0 = ((feeGrowth0Delta * currentLiquidity) / Q128).scaleDown(
    config.token0.token.decimals,
  );
  const feesToken1 = ((feeGrowth1Delta * currentLiquidity) / Q128).scaleDown(
    config.token1.token.decimals,
  );

  return [feesToken0, feesToken1];
}

export async function getTokenExchangeRates(
  ctx: EthContext,
): Promise<[BigDecimal, BigDecimal]> {
  // const tokenPrices = await Promise.all([
  //   oracle.getUsdExchangeRate(ctx, config.token0.token.address),
  //   oracle.getUsdExchangeRate(ctx, config.token1.token.address),
  // ]);
  const tokenPrices: [BigDecimal, BigDecimal] = [BigDecimal(1), BigDecimal(1)];
  return tokenPrices;
}
