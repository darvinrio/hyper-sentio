import { EthContext } from "@sentio/sdk/eth";
import { PoolState } from "./types.js";
import { SwapEventObject } from "./types/eth/vault3.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import { BigDecimal } from "@sentio/sdk";
import { HourPoolFeeState } from "./schema/schema.js";
import { Token } from "@uniswap/sdk-core";

const config = configs[deploymentID];
const tokens = config.tokens;

function getTokenSwapData(
  token: Token,
  price: BigDecimal,
  decimals: number,
  { amountIn, amountOut, tokenIn, tokenOut, swapFeeAmount }: SwapEventObject,
) {
  let amountInAdj = BigDecimal(0),
    amountOutAdj = BigDecimal(0),
    fee = BigDecimal(0);
  if (token.address === tokenIn) amountInAdj = amountIn.scaleDown(decimals);
  if (token.address === tokenOut) {
    amountOutAdj = amountOut.scaleDown(decimals);
    fee = swapFeeAmount.scaleDown(decimals);
  }
  return {
    token,
    amountInAdj,
    amountInUsd: amountInAdj.times(price),
    amountOutAdj,
    amountOutUsd: amountOutAdj.times(price),
    fee,
    feeUsd: fee.times(price),
  };
}

export async function logSwap(
  ctx: EthContext,
  currentState: PoolState,
  swapData: SwapEventObject,
) {
  const tokenData = tokens.map((t, i) =>
    getTokenSwapData(
      t.token,
      currentState.usdPrices[i],
      t.token.decimals,
      swapData,
    ),
  );

  type TokenBigDecimalKeys =
    | "amountInAdj"
    | "amountInUsd"
    | "amountOutAdj"
    | "amountOutUsd"
    | "fee"
    | "feeUsd";
  const sum = (key: TokenBigDecimalKeys) =>
    tokenData.reduce((a, d) => a.plus(d[key]), BigDecimal(0));

  // Find in/out token objects
  const swapInToken = tokens.find((t) => t.token.address === swapData.tokenIn);
  const swapOutToken = tokens.find(
    (t) => t.token.address === swapData.tokenOut,
  );

  ctx.eventLogger.emit("swap", {
    swapInToken: swapInToken ? JSON.stringify(swapInToken) : undefined,
    swapInVolume: sum("amountInAdj"),
    swapInVolumeUsd: sum("amountInUsd"),
    swapOutToken: swapOutToken ? JSON.stringify(swapOutToken) : undefined,
    swapOutVolume: sum("amountOutAdj"),
    swapOutVolumeUsd: sum("amountOutUsd"),
    swapFees: sum("fee"),
    swapFeesUsd: sum("feeUsd"),
  });

  const thisHour = BigInt(ctx.timestamp.getTime()) / (60n * 60n * 1000n);
  let state = await ctx.store.get(HourPoolFeeState, thisHour.toString());
  if (!state) {
    state = new HourPoolFeeState({
      id: thisHour.toString(),
      hour: thisHour,
      fees: tokenData.map((d) => d.fee),
      feesUsd: sum("feeUsd"),
      updatedAt: BigInt(ctx.timestamp.getTime()),
    });
  } else {
    state = new HourPoolFeeState({
      ...state,
      fees: state.fees.map((f, i) => f.plus(tokenData[i].fee)),
      feesUsd: state.feesUsd.plus(sum("feeUsd")),
      updatedAt: BigInt(ctx.timestamp.getTime()),
    });
  }
  await ctx.store.upsert(state);
}

export async function get24HourFees(ctx: EthContext): Promise<BigDecimal> {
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
