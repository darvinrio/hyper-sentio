import { EthContext } from "@sentio/sdk/eth";
import { StateUpdate } from "../coreTypes/state.js";
import {
  PerpPosition,
  SpotPosition,
  UsdcPosition,
  VaultPosition,
} from "../schema/schema.js";
import { DEFAULT_RATE } from "../constants/rate.js";

export async function updateState(
  ctx: EthContext,
  stateUpdate: StateUpdate,
  eventName: string,
) {
  ctx.eventLogger.emit("state_update", {
    time: String(stateUpdate.time),
    token: String(stateUpdate.token),
    isPerp: String(stateUpdate.isPerp),
    delta: String(stateUpdate.delta),
    vault: String(stateUpdate.vault),
  });
  if (stateUpdate.token === "USDC") {
    const currentState = await ctx.store.get(UsdcPosition, "LATEST");
    let newSpotBalance = currentState ? currentState.spotBalance : 0;
    let newPerpBalance = currentState ? currentState.perpBalance : 0;
    if (stateUpdate.isPerp) {
      newPerpBalance += stateUpdate.delta;
    } else if (stateUpdate.vault) {
      newPerpBalance += -stateUpdate.delta;
    } else {
      newSpotBalance += stateUpdate.delta;
    }
    const newState = new UsdcPosition({
      id: "LATEST",
      spotBalance: newSpotBalance,
      perpBalance: newPerpBalance,
      lastUpdatedAt: stateUpdate.time,
    });
    ctx.eventLogger.emit("usdc_debug", {
      update: JSON.stringify(stateUpdate),
      currentState: JSON.stringify(currentState),
      newState: JSON.stringify(newState),
    });
    await ctx.store.upsert(newState);
  } else {
    const tokenStd = stateUpdate.token;
    if (stateUpdate.isPerp) {
      const currentPerpState = await ctx.store.get(PerpPosition, tokenStd);
      const size = currentPerpState ? currentPerpState.size : 0;
      const leverage = currentPerpState ? currentPerpState.leverage : 10;
      const rate = currentPerpState ? currentPerpState.rate : DEFAULT_RATE;
      const newPerpState = new PerpPosition({
        id: tokenStd,
        leverage: leverage,
        rate: rate,
        size: size + stateUpdate.delta,
        lastUpdatedAt: stateUpdate.time,
        entryPrice: 0,
      });
      await ctx.store.upsert(newPerpState);
    } else {
      const currentSpotState = await ctx.store.get(SpotPosition, tokenStd);
      const balance = currentSpotState ? currentSpotState.balance : 0;
      const newSpotState = new SpotPosition({
        id: tokenStd,
        balance: balance + stateUpdate.delta,
        lastUpdatedAt: stateUpdate.time,
      });
      await ctx.store.upsert(newSpotState);
    }
  }
  if (stateUpdate.vault) {
    const vaultState = await ctx.store.get(VaultPosition, stateUpdate.vault);
    const balance = vaultState ? vaultState.balance : 0;
    const newVaultState = new VaultPosition({
      id: stateUpdate.vault,
      balance: balance + stateUpdate.delta,
      lastUpdatedAt: stateUpdate.time,
    });
    await ctx.store.upsert(newVaultState);
  }
}
