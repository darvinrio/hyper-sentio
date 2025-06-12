import { event } from "@sentio/sdk/aptos/builtin/0x1";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { CLPoolProcessor } from "./types/eth/clpool.js";
import { EthContext } from "@sentio/sdk/eth";
import { ProtocolState } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { tickToPrice } from "@uniswap/v3-sdk";
import { NFTManagerProcessor } from "./types/eth/nftmanager.js";

const config = configs[deploymentID];

CLPoolProcessor.bind({
  network: config.network,
  address: config.poolAddress,
  startBlock: config.startBlock,
})
  .onEventInitialize(async (event, ctx) => {
    const { sqrtPriceX96, tick } = event.args;
    const initState = new ProtocolState({
      id: "latest",
      liquidity: 0n,
      balance0: BigDecimal(0),
      balance1: BigDecimal(0),
      activeTick: tick,
      sqrtPriceX96: sqrtPriceX96,
    });
    await ctx.store.upsert(initState);
  })
  .onEventMint(async (event, ctx) => {
    const { owner, tickLower, tickUpper, amount, amount0, amount1 } =
      event.args;
    if (owner === config.nftManager) {
      return;
    }
    await updatePoolState(ctx, amount, amount0, amount1, 0n, 0n, "PoolMint");
  })
  .onEventBurn(async (event, ctx) => {
    const { owner, tickLower, tickUpper, amount, amount0, amount1 } =
      event.args;
    if (owner === config.nftManager) {
      return;
    }
    await updatePoolState(ctx, -amount, -amount0, -amount1, 0n, 0n, "PoolBurn");
  })
  .onEventCollect(async (event, ctx) => {
    const { owner, tickLower, tickUpper, amount0, amount1 } = event.args;
    if (owner === config.nftManager) {
      return;
    }
    await updatePoolState(ctx, 0n, -amount0, -amount1, 0n, 0n, "PoolCollect");
  })
  .onEventSwap(async (event, ctx) => {
    const { liquidity, amount0, amount1, sqrtPriceX96, tick } = event.args;
    await updatePoolState(
      ctx,
      liquidity,
      amount0,
      amount1,
      tick,
      sqrtPriceX96,
      "Swap",
    );
    await updateAll(ctx, "Swap");
  })
  .onEventCollectFees(async (event, ctx) => {
    const { amount0, amount1 } = event.args;
    await updatePoolState(
      ctx,
      0n,
      -amount0,
      -amount1,
      0n,
      0n,
      "PoolCollectFees",
    );
  })
  .onTimeInterval(
    async (_, ctx) => {
      await updateAll(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

NFTManagerProcessor.bind({
  network: config.network,
  address: config.nftManager,
  startBlock: config.startBlock,
})
  .onEventIncreaseLiquidity(async (event, ctx) => {
    const { tokenId, amount0, amount1, liquidity } = event.args;
    await updatePoolState(
      ctx,
      liquidity,
      amount0,
      amount1,
      0n,
      0n,
      "NFTIncreaseLiquidity",
    );
  })
  .onEventDecreaseLiquidity(async (event, ctx) => {
    const { tokenId, amount0, amount1, liquidity } = event.args;
    await updatePoolState(
      ctx,
      -liquidity,
      -amount0,
      -amount1,
      0n,
      0n,
      "NFTDecreaseLiquidity",
    );
  })
  .onEventCollect(async (event, ctx) => {
    const { tokenId, amount0, amount1 } = event.args;
    await updatePoolState(ctx, 0n, -amount0, -amount1, 0n, 0n, "NFTCollect");
  });

async function updateAll(ctx: EthContext, triggerEvent: string) {}

async function updatePoolState(
  ctx: EthContext,
  liquidityDelta: bigint,
  amount0Delta: bigint,
  amount1Delta: bigint,
  newActiveTick: bigint,
  newsqrtPriceX96: bigint,
  triggerEvent: string,
) {
  const prevState = await ctx.store.get(ProtocolState, "latest");
  const [prevBalance0, prevBalance1, prevLiquidity, activeTick, sqrtPriceX96] =
    [
      prevState?.balance0 ?? BigDecimal(0),
      prevState?.balance1 ?? BigDecimal(0),
      prevState?.liquidity ?? 0n,
      prevState?.activeTick ?? 0n,
      prevState?.sqrtPriceX96 ?? 0n,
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
    price: tickToPrice(
      config.token0.token,
      config.token1.token,
      Number(newState.activeTick),
    ).toSignificant(6),
    prevActiveTick: prevState?.activeTick,
    prevSqrtPriceX96: prevState?.sqrtPriceX96,
    prevPrice: tickToPrice(
      config.token0.token,
      config.token1.token,
      Number(prevState?.activeTick),
    ).toSignificant(6),
  });

  await ctx.store.upsert(newState);
}
