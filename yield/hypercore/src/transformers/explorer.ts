import { EthContext } from "@sentio/sdk/eth";
import { UpdateLeverage } from "../coreTypes/explorer.js";
import { PerpPosition } from "../schema/schema.js";
import { COIN_ID_MAP } from "../constants/coinId.js";
import { DEFAULT_RATE } from "../constants/rate.js";

export async function leverageUpdate(
  ctx: EthContext,
  leverageUpdate: UpdateLeverage,
) {
  const token = String(leverageUpdate.asset);
  const tokenStd = token in COIN_ID_MAP ? COIN_ID_MAP[token] : token;

  const currentPerpState = await ctx.store.get(PerpPosition, tokenStd);
  const rate = currentPerpState ? currentPerpState.rate : DEFAULT_RATE;

  if (currentPerpState) {
    const newPerpState = new PerpPosition({
      id: tokenStd,
      leverage: leverageUpdate.leverage,
      rate: rate,
      size: currentPerpState.size,
      lastUpdatedAt: BigInt(leverageUpdate.time),
      entryPrice: currentPerpState.entryPrice,
    });
    await ctx.store.upsert(newPerpState);
  } else {
    const newPerpState = new PerpPosition({
      id: tokenStd,
      rate: rate,
      leverage: leverageUpdate.leverage,
      size: 0,
      lastUpdatedAt: BigInt(leverageUpdate.time),
      entryPrice: 0,
    });
    await ctx.store.upsert(newPerpState);
  }
}
