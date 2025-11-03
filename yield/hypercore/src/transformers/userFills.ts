import { EthContext } from "@sentio/sdk/eth";
import { OrderDirection, UserFill } from "../coreTypes/userFills.js";
import { OrderSide } from "../coreTypes/common.js";
import { COIN_ID_MAP } from "../constants/coinId.js";
import { PerpPosition } from "../schema/schema.js";
import { StateUpdate } from "../coreTypes/state.js";
import { updateState } from "./state.js";

const perpOrderDirections: OrderDirection[] = [
  OrderDirection.OPEN_LONG,
  OrderDirection.OPEN_SHORT,
  OrderDirection.CLOSE_LONG,
  OrderDirection.CLOSE_SHORT,
  OrderDirection.ADL,
];

export async function userFillStateUpdate(ctx: EthContext, fill: UserFill) {
  const time = fill.time;
  const side = fill.side;
  const token = fill.coin;
  const startPosition = fill.startPosition;
  const sz = side === OrderSide.BUY ? fill.sz : -fill.sz;
  const isPerp = perpOrderDirections.includes(fill.dir);
  const pnl = fill.closedPnl;

  const tokenStd = token in COIN_ID_MAP ? COIN_ID_MAP[token] : token;
  const delta = sz;

  const feeTokenStd =
    fill.feeToken in COIN_ID_MAP ? COIN_ID_MAP[fill.feeToken] : fill.feeToken;
  const fee = fill.fee;

  // if (time === 1756148709819) {
  //   ctx.eventLogger.emit("debug_fill", {
  //     fill: fill,
  //     side: side,
  //     token: token,
  //     isPerp: isPerp,
  //     sz: sz,
  //     delta: delta,
  //   });
  // }

  // const currentState = await ctx.store.get(UsdcPosition, "LATEST");
  const currentPerpState = await ctx.store.get(PerpPosition, tokenStd);
  // const currentSpotState = await ctx.store.get(SpotPosition, tokenStd);
  let usdcNtl = 0;
  if (!isPerp) {
    usdcNtl = side === OrderSide.BUY ? -(fill.sz * fill.px) : fill.sz * fill.px;
  } else {
    const leverage = currentPerpState ? currentPerpState.leverage : 1;
    usdcNtl = -(sz * fill.px) / leverage;
    const currentPosition = currentPerpState ? currentPerpState.size : 0;
    // flip is when position changes side (when a direction is reduced)
    const flip =
      (currentPosition < 0 && delta > 0) || (currentPosition > 0 && delta < 0);
    usdcNtl = flip ? -usdcNtl : usdcNtl;
  }

  const stateUpdates: StateUpdate[] = [
    {
      time: BigInt(time),
      token: tokenStd,
      isPerp: isPerp,
      delta: delta,
    },
    {
      time: BigInt(time),
      token: "USDC",
      isPerp: isPerp,
      delta: usdcNtl,
    },
    {
      time: BigInt(time),
      token: feeTokenStd,
      isPerp: isPerp,
      delta: -fee,
    },
  ];

  if (isPerp) {
    stateUpdates.push({
      time: BigInt(time),
      token: "USDC",
      isPerp: isPerp,
      delta: pnl,
    });
  }

  for (const stateUpdate of stateUpdates) {
    await updateState(ctx, stateUpdate, fill.name);
  }
}
