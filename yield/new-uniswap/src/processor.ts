import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getCLPoolContractOnContext } from "./types/eth/clpool.js";
import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { Pool, Position } from "@uniswap/v3-sdk";
import {
  getPrjxNFTManagerContractOnContext,
  PrjxNFTManagerProcessor,
} from "./types/eth/prjxnftmanager.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { PoolNftPosition, PoolState } from "./types.js";
import { PositionState, ProtocolState } from "./schema/schema.js";

const config = configs[deploymentID];
const whitelistedAddresses = config.whitelistedAddresses || [];

PrjxNFTManagerProcessor.bind({
  network: config.network,
  address: config.nftManager,
  startBlock: config.startBlock,
})
  .onEventIncreaseLiquidity(async (event, ctx) => {
    const { tokenId, amount0, amount1, liquidity } = event.args;
    if (liquidity === 0n) {
      return;
    }
    await logOne(ctx, tokenId, event.name);
  })
  .onEventDecreaseLiquidity(async (event, ctx) => {
    const { tokenId, amount0, amount1, liquidity } = event.args;
    if (liquidity === 0n) {
      return;
    }
    await logOne(ctx, tokenId, event.name);
  })
  .onEventCollect(async (event, ctx) => {
    const { tokenId, amount0, amount1 } = event.args;
    if (amount0 === 0n && amount1 === 0n) {
      return;
    }
    await logOne(ctx, tokenId, event.name);
  })
  .onEventTransfer(async (event, ctx) => {
    const { from, to, tokenId } = event.args;
    if (isNullAddress(from)) {
      return;
    }
    await logOne(ctx, tokenId, event.name);
  })
  .onTimeInterval(async (_, ctx) => {
    const ids = await ctx.store.list(PositionState);
    await Promise.all(
      ids.map(async (position) => {
        const tokenId = BigInt(position.id as string);
        await logOne(ctx, tokenId, "TimeInterval");
      }),
    );
  });

async function logOne(ctx: EthContext, tokenId: bigint, eventName: string) {
  const protocolState = await ctx.store.get(ProtocolState, "LATEST");
  const positionState = await ctx.store.get(PositionState, tokenId);

  const highestId = protocolState ? protocolState.highestNFTId : tokenId - 1n;
  if (!protocolState) {
    const newProtocolState = new ProtocolState({
      id: "LATEST",
      highestNFTId: tokenId,
    });
    await ctx.store.upsert(newProtocolState);
  }

  if (!positionState && tokenId <= highestId) {
    // token id always increases. a position less than highest id must have been created and deleted
    ctx.eventLogger.emit("position_warning", {
      tokenId: tokenId,
      latestHighestId: protocolState?.highestNFTId!,
    });
    return;
  } else {
    const newHighestId = tokenId < highestId ? highestId : tokenId;
    const newProtocolState = new ProtocolState({
      id: "LATEST",
      highestNFTId: newHighestId,
    });
    await ctx.store.upsert(newProtocolState);
  }

  const poolContract = getCLPoolContractOnContext(ctx, config.poolAddress);
  const [poolState, poolLiquidity, token0Price, token1Price] =
    await Promise.all([
      poolContract.slot0(),
      poolContract.liquidity(),
      getUsdExchangeRate(ctx, config.token0.address),
      getUsdExchangeRate(ctx, config.token1.address),
    ]);
  const tokenPrices = [token0Price, token1Price];

  const nftManager = getPrjxNFTManagerContractOnContext(ctx, config.nftManager);

  // owner check
  const owner = await nftManager.ownerOf(tokenId);
  if (!whitelistedAddresses.includes(owner)) {
    return;
  }

  // pool check
  const position = await nftManager.positions(tokenId);
  if (position.liquidity === 0n) {
    return;
  }
  if (
    position.token0 !== config.token0.address ||
    position.token1 !== config.token1.address ||
    position.fee !== BigInt(config.fee)
  ) {
    return;
  }

  if (!positionState) {
    const validId = new PositionState({
      id: tokenId.toString(),
    });
    await ctx.store.upsert(validId);
  }

  await logAddress(
    ctx,
    tokenId,
    owner,
    eventName,
    poolState,
    position,
    poolLiquidity,
    tokenPrices,
  );
}

async function logAddress(
  ctx: EthContext,
  tokenId: bigint,
  owner: string,
  eventName: string,
  poolState: PoolState,
  position: PoolNftPosition,
  poolLiquidity: bigint,
  tokenPrices: BigDecimal[],
) {
  const poolSdk = new Pool(
    config.token0,
    config.token1,
    Number(config.fee),
    poolState.sqrtPriceX96.toString(),
    poolLiquidity.toString(),
    Number(poolState.tick),
  );

  const positionSdk = new Position({
    pool: poolSdk,
    liquidity: position.liquidity.toString(),
    tickLower: Number(position.tickLower),
    tickUpper: Number(position.tickUpper),
  });

  const amount0 = positionSdk.amount0.toFixed();
  const amount1 = positionSdk.amount1.toFixed();

  const tokenBalances = [BigDecimal(amount0), BigDecimal(amount1)];
  const tokens = [config.token0, config.token1];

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

  const now = ctx.timestamp.getTime();

  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: deploymentID,
    vaultType: "Uniswap V3",
    vaultName: config.name,
    vaultAddress: config.poolAddress,
    eventName: eventName,
    account: owner,
    balance: poolLiquidity,
    balanceUsd: newBalanceUSD,
    lastUpdatedAt: BigInt(now),
    // lastApr: currentState.swapApr,
    lastApr: 0,
    lastRate: 1,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),

    // DEBUG INFO
    balanceBreakdown: JSON.stringify(balanceBreakdown),
    positionId: tokenId.toString(),
    positionState: JSON.stringify(positionSdk),
  });
}
