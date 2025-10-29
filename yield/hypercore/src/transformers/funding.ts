import { EthContext } from "@sentio/sdk/eth";
import { UserFunding } from "../coreTypes/userFunding.js";
import { StateUpdate } from "../coreTypes/state.js";
import { updateState } from "./state.js";
import { COIN_ID_MAP } from "../constants/coinId.js";
import { PerpPosition } from "../schema/schema.js";
import { DEFAULT_LEVERAGE } from "../constants/leverage.js";

export async function userFundingStateUpdate(
  ctx: EthContext,
  funding: UserFunding,
) {
  const currentPerpState = await fundingUpdate(ctx, funding);
  const time = funding.time;
  const usdcDelta = funding.usdc;
  const token = funding.coin;
  const tokenStd = token in COIN_ID_MAP ? COIN_ID_MAP[token] : token;
  const size = funding.szi;
  const isPerp = true;

  const stateUpdates: StateUpdate[] = [
    {
      time: BigInt(time),
      token: "USDC",
      isPerp: isPerp,
      delta: usdcDelta,
    },
  ];

  for (const stateUpdate of stateUpdates) {
    await updateState(ctx, stateUpdate, funding.name);
  }

  // override perp position size if changed
  if (currentPerpState.size === size) {
    return;
  }
  ctx.eventLogger.emit("perp_position_funding_size_change", {
    currentTime: BigInt(funding.time),
    token: tokenStd,
    old_size: currentPerpState.size,
    new_size: size,
  });
  const newPerpState = new PerpPosition({
    id: tokenStd,
    leverage: currentPerpState.leverage,
    rate: currentPerpState.rate,
    size: size,
    lastUpdatedAt: BigInt(funding.time),
    entryPrice: currentPerpState.entryPrice,
  });
  await ctx.store.upsert(newPerpState);
}

export async function fundingUpdate(ctx: EthContext, funding: UserFunding) {
  const token = String(funding.coin);
  const tokenStd = token in COIN_ID_MAP ? COIN_ID_MAP[token] : token;

  const currentPerpState = await ctx.store.get(PerpPosition, tokenStd);
  const fundingRate = funding.fundingRate;
  const apr = fundingRate * 365 * 24 * 100;

  if (currentPerpState) {
    const newPerpState = new PerpPosition({
      id: tokenStd,
      leverage: currentPerpState.leverage,
      rate: apr,
      size: currentPerpState.size,
      lastUpdatedAt: BigInt(funding.time),
      entryPrice: currentPerpState.entryPrice,
    });
    await ctx.store.upsert(newPerpState);
    return newPerpState;
  } else {
    const newPerpState = new PerpPosition({
      id: tokenStd,
      rate: apr,
      leverage: DEFAULT_LEVERAGE,
      size: 0,
      lastUpdatedAt: BigInt(funding.time),
      entryPrice: 0,
    });
    await ctx.store.upsert(newPerpState);
    return newPerpState;
  }
}
