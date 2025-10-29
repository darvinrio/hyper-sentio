import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { Updates } from "./types.js";
import {
  PerpPosition,
  SpotPosition,
  StakePosition,
  UsdcPosition,
  VaultPosition,
} from "./schema/schema.js";
import { getPrice } from "./price.js";

const config = configs[deploymentID];
const vaultType = "Hypercore";
const address = config.address;

function roundToDecimals(value: number, decimals: number = 4): number {
  const multiplier = Math.pow(10, decimals);
  return Math.round(value * multiplier) / multiplier;
}

export async function logPositions(
  ctx: EthContext,
  eventName: string,
  update: Updates,
) {
  const currentTime = update.time;

  const [
    currentState,
    currentPerpState,
    currentSpotState,
    currentStakeState,
    currentVaultBalances,
  ] = await Promise.all([
    ctx.store.get(UsdcPosition, "LATEST"),
    ctx.store.list(PerpPosition),
    ctx.store.list(SpotPosition),
    ctx.store.get(StakePosition, "LATEST"),
    ctx.store.list(VaultPosition),
  ]);
  const deletePromises = [];

  if (currentStakeState) {
    const now = new Date(currentTime);
    const usdRate = await getPrice(ctx, "HYPE", now);
    const balanceUsd = currentStakeState.stakedAmount * (usdRate ?? 0);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: "hypercore",
      vaultType: vaultType,
      vaultName: "STAKE-HYPE",
      vaultAddress: "",
      eventName: eventName,
      account: address,
      balance: currentStakeState.stakedAmount,
      balanceUsd: balanceUsd,
      lastUpdatedAt: currentStakeState.lastUpdatedAt,
      lastApr: currentStakeState.rate,
      lastRate: 1,
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      update: JSON.stringify(update),
    });
    if (roundToDecimals(currentStakeState.stakedAmount) === 0) {
      deletePromises.push(ctx.store.delete(StakePosition, "LATEST"));
    }
  }
  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: "hypercore",
    vaultType: vaultType,
    vaultName: "SPOT-USDC",
    vaultAddress: "",
    eventName: eventName,
    account: address,
    balance: currentState?.spotBalance || 0,
    balanceUsd: currentState?.spotBalance || 0,
    lastUpdatedAt: currentState?.lastUpdatedAt || 0,
    lastApr: 0,
    lastRate: 1,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),
    // debug
    currentTime: currentTime,
    update: JSON.stringify(update),
  });
  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: "hypercore",
    vaultType: vaultType,
    vaultName: "PERP-USDC",
    vaultAddress: "",
    eventName: eventName,
    account: address,
    balance: currentState?.perpBalance || 0,
    balanceUsd: currentState?.perpBalance || 0,
    lastUpdatedAt: currentState?.lastUpdatedAt || 0,
    lastApr: 0,
    lastRate: 1,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),
    // debug
    currentTime: currentTime,
    update: JSON.stringify(update),
  });
  for (const perpPos of currentPerpState) {
    const now = new Date(currentTime);
    const usdRate = await getPrice(ctx, perpPos.id as string, now);
    const balanceUsd = perpPos.size * (usdRate ?? 0);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: "hypercore",
      vaultType: vaultType,
      vaultName: `PERP-${perpPos.id}`,
      vaultAddress: "",
      eventName: eventName,
      account: address,
      balance: perpPos.size,
      balanceUsd: balanceUsd,
      lastUpdatedAt: perpPos.lastUpdatedAt,
      lastApr: perpPos.rate,
      lastRate: 1,
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      update: JSON.stringify(update),
    });
    if (roundToDecimals(perpPos.size) === 0) {
      deletePromises.push(ctx.store.delete(PerpPosition, perpPos.id as string));
    }
  }
  for (const spotPos of currentSpotState) {
    const now = new Date(currentTime);
    const usdRate = await getPrice(ctx, spotPos.id as string, now);
    const balanceUsd = spotPos.balance * (usdRate ?? 0);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: "hypercore",
      vaultType: vaultType,
      vaultName: `SPOT-${spotPos.id}`,
      vaultAddress: "",
      eventName: eventName,
      account: address,
      balance: spotPos.balance,
      balanceUsd: balanceUsd,
      lastUpdatedAt: spotPos.lastUpdatedAt,
      lastApr: 0,
      lastRate: 1,
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      update: JSON.stringify(update),
    });
    if (roundToDecimals(spotPos.balance) === 0) {
      deletePromises.push(ctx.store.delete(SpotPosition, spotPos.id as string));
    }
  }
  for (const vaultPos of currentVaultBalances) {
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: "hypercore",
      vaultType: vaultType,
      vaultName: `VAULT-${vaultPos.id}`,
      vaultAddress: vaultPos.id,
      eventName: eventName,
      account: address,
      balance: vaultPos.balance,
      balanceUsd: vaultPos.balance,
      lastUpdatedAt: vaultPos.lastUpdatedAt,
      lastApr: 0,
      lastRate: 1,
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      update: JSON.stringify(update),
    });
    if (roundToDecimals(vaultPos.balance) === 0) {
      deletePromises.push(
        ctx.store.delete(VaultPosition, vaultPos.id as string),
      );
    }
  }

  await Promise.all(deletePromises);
}
