import { EthContext } from "@sentio/sdk/eth";
import { TWAP, TwapStatus } from "../core_types/twap.js";
import { OrderSide } from "../core_types/common.js";
import { PerpPosition, SpotPosition, UsdcPosition } from "../schema/schema.js";
import { COIN_ID_MAP } from "../constants/coinId.js";
import { StateUpdate } from "../core_types/state.js";
import { updateState } from "./state.js";

export async function twapStateUpdate(ctx: EthContext, twap: TWAP) {
  if (twap.status === TwapStatus.ACTIVATED) {
    return;
  }

  const time = twap.time;
  const side = twap.side;
  const token = twap.coin;
  const isPerp = token.startsWith("@") ? false : true;
  const delta = side === OrderSide.BUY ? twap.executedNtl : -twap.executedNtl;

  const tokenStd = token in COIN_ID_MAP ? COIN_ID_MAP[token] : token;

  // const currentState = await ctx.store.get(UsdcPosition, "LATEST");
  const currentPerpState = await ctx.store.get(PerpPosition, tokenStd);
  // const currentSpotState = await ctx.store.get(SpotPosition, tokenStd);
  let usdcNtl = 0;
  if (!isPerp) {
    usdcNtl = side === OrderSide.BUY ? -twap.executedNtl : twap.executedNtl;
  } else {
    const leverage = currentPerpState ? currentPerpState.leverage : 1;
    usdcNtl = -twap.executedNtl / leverage;
    const currentPosition = currentPerpState ? currentPerpState.size : 0;
    // flip is when position changes side (when a direction is reduced)
    const flip =
      (currentPosition < 0 && delta > 0) || (currentPosition > 0 && delta < 0);
    usdcNtl = flip ? -usdcNtl : usdcNtl;
  }

  const stateUpdates: StateUpdate[] = [
    {
      time: BigInt(time) * 1000n,
      token: tokenStd,
      is_perp: isPerp,
      delta: delta,
    },
    {
      time: BigInt(time) * 1000n,
      token: "USDC",
      is_perp: false,
      delta: usdcNtl,
    },
  ];

  for (const stateUpdate of stateUpdates) {
    await updateState(ctx, stateUpdate);
  }
}
