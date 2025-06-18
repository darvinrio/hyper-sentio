import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { CLPoolProcessor } from "./types/eth/clpool.js";
import { EthContext } from "@sentio/sdk/eth";
import { PositionState, ProtocolState } from "./schema/schema.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { Pool, Position, tickToPrice } from "@uniswap/v3-sdk";
import {
  getNFTManagerContractOnContext,
  NFTManagerProcessor,
} from "./types/eth/nftmanager.js";
import { GroupedPoints, PointOutput } from "./types.js";
import { MissingStateError } from "./error.js";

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
    if (owner === config.nftManager) {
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
    if (owner === config.nftManager) {
      return;
    }

    const id = owner + "_" + tickLower + "_" + tickUpper;
    const currentState = await getCurrentState(ctx);
    await updateOne(ctx, id, amount, currentState, "PoolBurn");
  })
  .onEventCollect(async (event, ctx) => {
    const { owner, tickLower, tickUpper, amount0, amount1 } = event.args;
    const [prevState, newState] = await updatePoolState(
      ctx,
      0n,
      -amount0,
      -amount1,
      0n,
      0n,
      "PoolCollect",
    );
    if (owner === config.nftManager) {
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
      // checking if NFT should be processed
      // only need this at the first appearance of NFT
      if (
        _positions.token0 === config.token0.token.address &&
        _positions.token1 === config.token1.token.address &&
        _positions.tickSpacing === config.tickSpacing
      ) {
      } else {
        return;
      }
      owner = _owner;
      tickLower = _positions.tickLower;
      tickUpper = _positions.tickUpper;
    } else {
      (owner = position.owner), (tickLower = position.tickLower);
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

async function updatePoolState(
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

function updatePosition(
  ctx: EthContext,
  position: PositionState,
  liquidityDelta: bigint,
  currentState: ProtocolState,
  triggerEvent: string,
) {
  const newLiquidity = position.liquidity + liquidityDelta;
  const pool = new Pool(
    config.token0.token,
    config.token1.token,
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

  processAccount(ctx, position, newPosition, triggerEvent);
  return newPosition;
}

function processAccount(
  ctx: EthContext,
  oldAccount: PositionState,
  newAccount: PositionState,
  triggerEvent: string,
) {
  const prevUpdatedAt = oldAccount.updatedAt;
  const newUpdatedAt = newAccount.updatedAt;
  const deltaSeconds = (newUpdatedAt - prevUpdatedAt) / 1000n;
  const hoursElapsed = deltaSeconds.asBigDecimal().div(3600);

  const oldTokenBalances = [oldAccount.balance0, oldAccount.balance1];
  const pointMap = [config.token0.points, config.token1.points];

  const points: PointOutput[] = oldTokenBalances.flatMap(
    (prevBalance, index) => {
      return pointMap[index].map((point) => {
        const {
          campaignId,
          pointId,
          startTimestamp,
          endTimestamp,
          baseRatePerHour,
          multiplier,
        } = point;

        const calcStartTimestamp =
          startTimestamp < prevUpdatedAt ? prevUpdatedAt : startTimestamp;
        const calcEndTimestamp =
          endTimestamp > newUpdatedAt ? newUpdatedAt : endTimestamp;
        const pointSeconds =
          calcEndTimestamp > calcStartTimestamp
            ? (calcEndTimestamp - calcStartTimestamp) / 1000n
            : 0n;
        const pointHours = pointSeconds.asBigDecimal().div(3600);

        const pointsEarned = prevBalance
          .times(pointHours)
          .times(baseRatePerHour)
          .times(multiplier);

        return {
          campaignId,
          pointId,
          pointSeconds,
          pointsEarned,
          calcStartTimestamp,
          calcEndTimestamp,
        };
      });
    },
  );

  const newBalanceUSD = newAccount.balance0.plus(newAccount.balance1);

  ctx.eventLogger.emit("account_snapshot", {
    account: oldAccount.owner,
    id: oldAccount.id,
    triggerEvent,
    points: JSON.stringify(groupAndSumPoints(points)),
    pointsBreakDown: JSON.stringify(points),
    prevBalance: oldAccount.liquidity,
    newBalance: newAccount.liquidity,
    prevToken0Balance: oldAccount.balance0,
    newToken0Balance: newAccount.balance0,
    prevToken1Balance: oldAccount.balance1,
    newToken1Balance: newAccount.balance1,
    prevUpdatedAt,
    newUpdatedAt,
    // balanceHours,
    // rate,
    newBalanceUSD: newBalanceUSD,
  });
}

function groupAndSumPoints(points: PointOutput[]): GroupedPoints[] {
  const groupedMap = new Map<string, GroupedPoints>();

  points.forEach((point) => {
    const key = `${point.pointId}`;

    if (groupedMap.has(key)) {
      const existing = groupedMap.get(key)!;
      existing.totalPointsEarned = existing.totalPointsEarned.plus(
        point.pointsEarned,
      );
    } else {
      groupedMap.set(key, {
        pointId: point.pointId,
        totalPointsEarned: point.pointsEarned,
      });
    }
  });

  return Array.from(groupedMap.values());
}

async function getCurrentState(ctx: EthContext): Promise<ProtocolState> {
  const currentState = await ctx.store.get(ProtocolState, "latest");
  if (!currentState) {
    throw new MissingStateError(ctx);
  }
  return currentState;
}

async function isPoolNFT(ctx: EthContext, tokenId: bigint) {
  const nftManager = getNFTManagerContractOnContext(ctx, config.nftManager);
  try {
    const tokenInfo = await nftManager.positions(tokenId);
    return (
      tokenInfo.token0 === config.token0.token.address &&
      tokenInfo.token1 === config.token1.token.address &&
      tokenInfo.tickSpacing === config.tickSpacing
    );
  } catch (e) {
    // console.error(
    //   `positions(${tokenId}) call failed at txn ${ctx.transactionHash}:`,
    //   e?.message,
    // );
    // ctx.eventLogger.emit("position_fail", {
    //   tokenId: tokenId,
    //   severity: 3,
    //   error: e?.message,
    // });
    return false;
  }
}
