import { EthContext } from "@sentio/sdk/eth";
import { PoolState } from "./types.js";
import { SwapEventObject } from "./types/eth/vault3.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import { BigDecimal } from "@sentio/sdk";
import { HourPoolFeeState } from "./schema/schema.js";

const config = configs[deploymentID];
const tokens = config.tokens;

export async function logSwap(
  ctx: EthContext,
  currentState: PoolState,
  swapData: SwapEventObject,
) {
  const {
    amountIn,
    amountOut,
    tokenIn,
    tokenOut,
    swapFeePercentage,
    swapFeeAmount,
    pool,
  } = swapData;

  const swapAmountData = tokens.map((token, i) => {
    let amountAdj = BigDecimal(0);
    let amountUsd = BigDecimal(0);
    let fee = BigDecimal(0);
    let feeUsd = BigDecimal(0);
    let amountInAdj = BigDecimal(0);
    let amountOutAdj = BigDecimal(0);
    let amountInUsd = BigDecimal(0);
    let amountOutUsd = BigDecimal(0);
    if (token.token.address === tokenIn) {
      amountAdj = amountIn.scaleDown(token.token.decimals);
      amountUsd = amountAdj.times(currentState.usdPrices[i]);
      amountInAdj = amountAdj;
      amountInUsd = amountUsd;
    } else if (token.token.address === tokenOut) {
      amountAdj = amountOut.scaleDown(token.token.decimals);
      amountUsd = amountAdj.times(currentState.usdPrices[i]);
      amountOutAdj = amountAdj;
      amountOutUsd = amountUsd;
      fee = swapFeeAmount.scaleDown(token.token.decimals);
      feeUsd = fee.times(currentState.usdPrices[i]);
    }
    return {
      token,
      amountAdj,
      amountUsd,
      fee,
      feeUsd,
      amountInAdj,
      amountOutAdj,
      amountInUsd,
      amountOutUsd,
    };
  });

  const swapFees = swapAmountData.reduce(
    (sum, d) => sum.plus(d.fee),
    BigDecimal(0),
  );
  const swapFeesUsd = swapAmountData.reduce(
    (sum, d) => sum.plus(d.feeUsd),
    BigDecimal(0),
  );
  const swapInVolume = swapAmountData.reduce(
    (sum, d) => sum.plus(d.amountInAdj),
    BigDecimal(0),
  );
  const swapOutVolume = swapAmountData.reduce(
    (sum, d) => sum.plus(d.amountOutAdj),
    BigDecimal(0),
  );
  const swapInVolumeUsd = swapAmountData.reduce(
    (sum, d) => sum.plus(d.amountInUsd),
    BigDecimal(0),
  );
  const swapOutVolumeUsd = swapAmountData.reduce(
    (sum, d) => sum.plus(d.amountOutUsd),
    BigDecimal(0),
  );

  ctx.eventLogger.emit("swap", {
    // data
    swapInToken: JSON.stringify(
      tokens.filter((token) => token.token.address === tokenIn),
    ),
    swapInVolume,
    swapInVolumeUsd,

    swapOutToken: JSON.stringify(
      tokens.filter((token) => token.token.address === tokenOut),
    ),
    swapOutVolume,
    swapOutVolumeUsd,

    swapFees: swapFees,
    swapFeesUsd: swapFeesUsd,
  });

  const thisHour = BigInt(ctx.timestamp.getTime()) / (60n * 60n * 1000n);
  const thisHourFeeState = await ctx.store.get(
    HourPoolFeeState,
    thisHour.toString(),
  );
  if (!thisHourFeeState) {
    const newHourVol = new HourPoolFeeState({
      id: thisHour.toString(),
      hour: thisHour,
      fees: swapAmountData.map((d) => d.fee),
      feesUsd: swapFeesUsd,
      updatedAt: BigInt(ctx.timestamp.getTime()),
    });

    await ctx.store.upsert(newHourVol);
  } else {
    const newFees = thisHourFeeState.fees.map((fee, i) => {
      return fee.plus(swapAmountData[i].fee);
    });
    const newHourVol = new HourPoolFeeState({
      id: thisHour.toString(),
      hour: thisHour,
      fees: newFees,
      feesUsd: thisHourFeeState.feesUsd.plus(swapFeesUsd),
      updatedAt: BigInt(ctx.timestamp.getTime()),
    });

    await ctx.store.upsert(newHourVol);
  }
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
