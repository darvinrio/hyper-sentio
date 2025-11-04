import { EthContext } from "@sentio/sdk/eth";
import { HourPoolFeeState, ProtocolState } from "./schema/schema.js";
import { SwapEventObject } from "./types/eth/clpool.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];

export async function logSwap(
  ctx: EthContext,
  currentState: ProtocolState,
  swapData: SwapEventObject,
) {
  const { liquidity, amount0, amount1, sqrtPriceX96, tick, sender, recipient } =
    swapData;
  const amount0Adj = amount0.scaleDown(config.token0.token.decimals);
  const amount1Adj = amount1.scaleDown(config.token1.token.decimals);
  const amount0Usd = amount0Adj.times(currentState.token0Price);
  const amount1Usd = amount1Adj.times(currentState.token1Price);

  const swapOutVolume = amount0 < 0n ? amount0Adj : amount1Adj;
  const swapOutVolumeUsd = amount0 < 0n ? amount0Usd : amount1Usd;
  const swapOutToken = amount0 < 0n ? config.token0.token : config.token1.token;

  const swapInVolume = amount0 < 0n ? amount1Adj : amount0Adj;
  const swapInToken = amount0 < 0n ? config.token1.token : config.token0.token;
  const swapInVolumeUsd = amount0 < 0n ? amount1Usd : amount0Usd;

  const swapInFees = swapInVolume.times(config.kittenFee).div(1000000);
  const swapInFeesUsd = swapInVolumeUsd.times(config.kittenFee).div(1000000);

  const token0Fees = amount0 < 0n ? BigDecimal(0) : swapInFees;
  const token1Fees = amount0 < 0n ? swapInFees : BigDecimal(0);

  ctx.eventLogger.emit("swap", {
    sender,
    recipient,
    amount0: amount0Adj,
    amount1: amount1Adj,
    sqrtPriceX96,
    tick,

    // data
    swapInToken: JSON.stringify(swapInToken),
    swapInVolume,
    swapInVolumeUsd,

    swapOutToken: JSON.stringify(swapOutToken),
    swapOutVolume,
    swapOutVolumeUsd,

    swapFees: swapInFees,
    swapFeesUsd: swapInFeesUsd,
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
      fees0: token0Fees,
      fees1: token1Fees,
      feesUsd: swapInFeesUsd,
      updatedAt: BigInt(ctx.timestamp.getTime()),
    });

    await ctx.store.upsert(newHourVol);
  } else {
    const newHourVol = new HourPoolFeeState({
      id: thisHour.toString(),
      hour: thisHour,
      fees0: thisHourFeeState.fees0.plus(token0Fees),
      fees1: thisHourFeeState.fees1.plus(token1Fees),
      feesUsd: thisHourFeeState.feesUsd.plus(swapInFeesUsd),
      updatedAt: BigInt(ctx.timestamp.getTime()),
    });

    await ctx.store.upsert(newHourVol);
  }
}
