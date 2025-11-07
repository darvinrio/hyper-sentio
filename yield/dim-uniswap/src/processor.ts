import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { CLPoolProcessor } from "./types/eth/clpool.js";
import { EthContext } from "@sentio/sdk/eth";
import { PositionState, ProtocolState } from "./schema/schema.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { Pool, Position } from "@uniswap/v3-sdk";
import {
  getNFTManagerContractOnContext,
  NFTManagerProcessor,
} from "./types/eth/nftmanager.js";
import {
  getCurrentState,
  getTokenExchangeRates,
  updatePoolState,
} from "./state.js";
import { logSwap } from "./swap.js";
import { isPrjxNFT } from "./prjx.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";

const config = configs[deploymentID];
const whitelistedAddresses = config.whitelistedAddresses || [];

CLPoolProcessor.bind({
  network: config.network,
  address: config.poolAddress,
  startBlock: config.startBlock,
})
  .onEventInitialize(async (event, ctx) => {
    const { sqrtPriceX96, tick } = event.args;
    const tokenPrices = await getTokenExchangeRates(ctx);
    const initState = new ProtocolState({
      id: "latest",
      liquidity: 0n,
      balance0: BigDecimal(0),
      balance1: BigDecimal(0),
      activeTick: tick,
      sqrtPriceX96: sqrtPriceX96,
      token0Price: tokenPrices[0],
      token1Price: tokenPrices[1],
      swapApr: BigDecimal(0),
    });
    await ctx.store.upsert(initState);
  })
  .onEventMint(async (event, ctx) => {
    const { owner, tickLower, tickUpper, amount, amount0, amount1 } =
      event.args;
    if (amount === 0n) {
      return;
    }
    const [prevState, newState] = await updatePoolState(
      ctx,
      amount,
      amount0,
      amount1,
      0n,
      0n,
      "PoolMint",
    );
    if (owner === config.nftManager || !whitelistedAddresses.includes(owner)) {
      return;
    }

    const id = owner + "_" + tickLower + "_" + tickUpper;
    await updateOne(ctx, id, amount, newState, "PoolMint");
  })
  .onEventBurn(async (event, ctx) => {
    const { owner, tickLower, tickUpper, amount, amount0, amount1 } =
      event.args;
    if (amount === 0n) {
      return;
    }
    // no token balance update in Burn, its automatically handled by Collect
    if (owner === config.nftManager || !whitelistedAddresses.includes(owner)) {
      return;
    }

    const id = owner + "_" + tickLower + "_" + tickUpper;
    const currentState = await getCurrentState(ctx);
    await updateOne(ctx, id, amount, currentState, "PoolBurn");
  })
  .onEventCollect(async (event, ctx) => {
    const { owner, tickLower, tickUpper, amount0, amount1 } = event.args;
    if (tickUpper === tickLower) {
      await badTicks(ctx, owner, tickLower, tickUpper);
      return;
    }
    const [prevState, newState] = await updatePoolState(
      ctx,
      0n,
      -amount0,
      -amount1,
      0n,
      0n,
      "PoolCollect",
    );
    if (owner === config.nftManager || !whitelistedAddresses.includes(owner)) {
      return;
    }

    const id = owner + "_" + tickLower + "_" + tickUpper;
    await updateOne(ctx, id, 0n, newState, "PoolCollect");
  })
  .onEventSwap(async (event, ctx) => {
    const { liquidity, amount0, amount1, sqrtPriceX96, tick } = event.args;
    const [prevState, newState] = await updatePoolState(
      ctx,
      liquidity,
      amount0,
      amount1,
      tick,
      sqrtPriceX96,
      "Swap",
    );
    await logSwap(ctx, newState, event.args);
    await updateSome(ctx, "Swap", tick, prevState.activeTick);
  })
  .onEventCollectFees(async (event, ctx) => {
    const { amount0, amount1 } = event.args;
    const [prevState, newState] = await updatePoolState(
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
      const [prevState, newState] = await updatePoolState(
        ctx,
        0n,
        0n,
        0n,
        0n,
        0n,
        "TimeInterval",
      );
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
    if (liquidity === 0n) {
      return;
    }
    if (!(await isPoolNFT(ctx, tokenId))) {
      return;
    }
    const currentState = await getCurrentState(ctx);
    await updateOne(
      ctx,
      tokenId.toString(),
      liquidity,
      currentState,
      "NFTIncreaseLiquidity",
    );
  })
  .onEventDecreaseLiquidity(async (event, ctx) => {
    const { tokenId, amount0, amount1, liquidity } = event.args;
    if (liquidity === 0n) {
      return;
    }
    if (!(await isPoolNFT(ctx, tokenId))) {
      return;
    }
    const currentState = await getCurrentState(ctx);
    await updateOne(
      ctx,
      tokenId.toString(),
      -liquidity,
      currentState,
      "NFTDecreaseLiquidity",
    );
  })
  .onEventCollect(async (event, ctx) => {
    const { tokenId, amount0, amount1 } = event.args;
    if (!(await isPoolNFT(ctx, tokenId))) {
      return;
    }
    const currentState = await getCurrentState(ctx);
    await updateOne(ctx, tokenId.toString(), 0n, currentState, "NFTCollect");
  });
// .onEventTransfer(async (event, ctx) => {
//   const { from, to, tokenId } = event.args;
//   const currentState = await getCurrentState(ctx);
//   // await updatePosition(ctx, tokenId.toString(), liquidity, "NFTTransfer")
// });

async function updateSome(
  ctx: EthContext,
  triggerEvent: string,
  activeTick: bigint,
  prevActiveTick: bigint,
) {
  const upperActive = prevActiveTick > activeTick ? prevActiveTick : activeTick;
  const lowerActive = prevActiveTick > activeTick ? activeTick : prevActiveTick;
  const positions = await ctx.store.list(PositionState, [
    { field: "tickLower", op: "<=", value: upperActive },
    { field: "tickUpper", op: ">=", value: lowerActive },
  ]);
  const currentState = await getCurrentState(ctx);
  let newPositions: PositionState[] = [];
  positions.map((position) => {
    newPositions.push(
      updatePosition(ctx, position, 0n, currentState, triggerEvent),
    );
  });
  await ctx.store.upsert(newPositions);
}

async function updateAll(ctx: EthContext, triggerEvent: string) {
  const positions = await ctx.store.list(PositionState);
  const currentState = await getCurrentState(ctx);
  let newPositions: PositionState[] = [];
  positions.map((position) => {
    newPositions.push(
      updatePosition(ctx, position, 0n, currentState, triggerEvent),
    );
  });
  await ctx.store.upsert(newPositions);
}

async function updateOne(
  ctx: EthContext,
  id: string,
  liquidityDelta: bigint,
  currentState: ProtocolState,
  triggerEvent: string,
) {
  let position = await ctx.store.get(PositionState, id);
  let owner: string;
  let tickLower: bigint;
  let tickUpper: bigint;
  // check for non-nft position
  if (id.includes("_")) {
    const [ownerStr, tickLowerStr, tickUpperStr] = id.split("_");
    owner = ownerStr;
    tickLower = BigInt(tickLowerStr);
    tickUpper = BigInt(tickUpperStr);
  } else {
    // inorder to handle staking (cause the gauge becomes the owner)
    // its safe to get the owner from position
    // TODO: we need to handle NFT transfers between addresses
    if (!position) {
      // if no position for other events, its not pool NFT
      if (triggerEvent !== "NFTIncreaseLiquidity") {
        return;
      }
      const nftManager = getNFTManagerContractOnContext(ctx, config.nftManager);
      const [_owner, _positions] = await Promise.all([
        nftManager.ownerOf(id),
        nftManager.positions(id),
      ]).catch(() => {
        return [undefined, undefined];
      });
      if (!_owner || !_positions) {
        ctx.eventLogger.emit("nft_position_not_found", {
          severity: LogLevel.ERROR,
          id: id,
        });
        return;
      }
      owner = _owner;
      tickLower = _positions.tickLower;
      tickUpper = _positions.tickUpper;
    } else {
      ((owner = position.owner), (tickLower = position.tickLower));
      tickUpper = position.tickUpper;
    }
  }

  if (!position) {
    position = new PositionState({
      id: id,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      owner: owner,
      tickLower: tickLower,
      tickUpper: tickUpper,
      liquidity: 0n,
      balance0: BigDecimal(0),
      balance1: BigDecimal(0),
    });
  }

  const newPosition = updatePosition(
    ctx,
    position,
    liquidityDelta,
    currentState,
    triggerEvent,
  );

  if (newPosition.balance0.eq(0) && newPosition.balance1.eq(0)) {
    await ctx.store.delete(PositionState, newPosition.id as string);
  } else {
    await ctx.store.upsert(newPosition);
  }
}

function updatePosition(
  ctx: EthContext,
  position: PositionState,
  liquidityDelta: bigint,
  currentState: ProtocolState,
  triggerEvent: string,
) {
  const newLiquidity = position.liquidity + liquidityDelta;
  const pool = new Pool(
    config.token0,
    config.token1,
    Number(config.fee),
    currentState.sqrtPriceX96.toString(),
    currentState.liquidity.toString(),
    Number(currentState.activeTick),
  );
  const sdkPosition = new Position({
    pool: pool,
    tickLower: Number(position.tickLower),
    tickUpper: Number(position.tickUpper),
    liquidity: newLiquidity.toString(),
  });
  const amount0 = sdkPosition.amount0.toFixed();
  const amount1 = sdkPosition.amount1.toFixed();

  const newPosition = new PositionState({
    id: position.id,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    owner: position.owner,
    tickLower: position.tickLower,
    tickUpper: position.tickUpper,
    liquidity: newLiquidity,
    balance0: BigDecimal(amount0),
    balance1: BigDecimal(amount1),
  });

  const tokenBalances = [newPosition.balance0, newPosition.balance1];
  const tokens = [config.token0, config.token1];
  const tokenPrices = [currentState.token0Price, currentState.token1Price];

  let newBalanceUSD = BigDecimal(0);
  const balanceBreakdown: BalanceOutput[] = tokens.map((token, i) => {
    const tokenPrice = tokenPrices[i];
    const tokenBalance = tokenBalances[i];
    const usd = tokenBalance.times(tokenPrice);

    newBalanceUSD = newBalanceUSD.plus(usd);

    return {
      token: token.address,
      symbol: token.symbol ?? "",
      native: tokenBalance,
      usd,
    };
  });

  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: deploymentID,
    vaultType: "Uniswap V3",
    vaultName: config.name,
    vaultAddress: config.poolAddress,
    eventName: triggerEvent,
    account: position.owner,
    balance: newPosition.liquidity,
    balanceUsd: newBalanceUSD,
    lastUpdatedAt: Number(newPosition.updatedAt),
    lastApr: currentState.swapApr,
    lastRate: 1,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),

    // DEBUG INFO
    balanceBreakdown: JSON.stringify(balanceBreakdown),
    positionId: position.id,
    positionState: JSON.stringify(newPosition),
  });

  // processAccount(ctx, position, newPosition, currentState, triggerEvent);
  return newPosition;
}
async function isPoolNFT(ctx: EthContext, tokenId: bigint) {
  // if already exists, no need to check
  const position = await ctx.store.get(PositionState, tokenId);
  if (position) {
    if (whitelistedAddresses.includes(position.owner)) {
      return true;
    } else {
      return false;
    }
  }
  // nft check
  if (config.nftChecker === "prjx") {
    return await isPrjxNFT(ctx, tokenId);
  }
  // default velo check
  const nftManager = getNFTManagerContractOnContext(ctx, config.nftManager);
  try {
    const [tokenInfo, owner] = await Promise.all([
      nftManager.positions(tokenId),
      nftManager.ownerOf(tokenId),
    ]);
    return (
      tokenInfo.token0 === config.token0.address &&
      tokenInfo.token1 === config.token1.address &&
      tokenInfo.tickSpacing === config.tickSpacing &&
      whitelistedAddresses.includes(owner)
    );
  } catch (e) {
    // console.error(
    //   `positions(${tokenId}) call failed at txn ${ctx.transactionHash}:`,
    //   e?.message,
    // );
    ctx.eventLogger.emit("position_fail", {
      tokenId: tokenId,
      severity: 3,
      error: e?.message,
    });
    return false;
  }
}

async function badTicks(
  ctx: EthContext,
  owner: string,
  tickLower: bigint,
  tickUpper: bigint,
) {
  ctx.eventLogger.emit("invalid_position", {
    severity: LogLevel.WARNING,
    owner: owner,
    tickLower: tickLower,
    tickUpper: tickUpper,
  });
  return;
}
