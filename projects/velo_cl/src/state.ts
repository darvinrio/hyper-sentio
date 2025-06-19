import { EthContext } from "@sentio/sdk/eth";
import { ProtocolState } from "./schema/schema.js";
import { MissingStateError } from "./error.js";
import { BigDecimal } from "@sentio/sdk";
import { tickToPrice } from "@uniswap/v3-sdk";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";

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
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    liquidity: newState.liquidity,
    token0balance: newState.balance0,
    token1balance: newState.balance1,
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