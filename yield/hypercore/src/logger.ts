import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { Updates } from "./types.js";
import {
  PerpPosition,
  PortfolioPosition,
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
    currentPortfolio,
  ] = await Promise.all([
    ctx.store.get(UsdcPosition, "LATEST"),
    ctx.store.list(PerpPosition),
    ctx.store.list(SpotPosition),
    ctx.store.get(StakePosition, "LATEST"),
    ctx.store.list(VaultPosition),
    ctx.store.get(PortfolioPosition, "LATEST"),
  ]);
  const deletePromises = [];
  let spotNonUsdcValue = 0;

  if (currentStakeState) {
    const now = new Date(currentTime);
    const usdRate = await getPrice(ctx, "HYPE", now);
    const balanceUsd = currentStakeState.stakedAmount * (usdRate ?? 0);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: "hypercore_stake_hype",
      vaultType: vaultType,
      vaultName: "Staking Hype",
      vaultAddress: "",
      eventName: eventName,
      account: address,
      balance: currentStakeState.stakedAmount,
      balanceUsd: balanceUsd,
      lastUpdatedAt: currentStakeState.lastUpdatedAt,
      lastApr: currentStakeState.rate,
      lastRate: 1,
      // aprBreakdown: JSON.stringify([]),
      // aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      // currentTimestamp: new Date(currentTime).toISOString(),
      update: JSON.stringify(update),
      usdRate: usdRate,
    });
    spotNonUsdcValue += balanceUsd;
    if (roundToDecimals(currentStakeState.stakedAmount) === 0) {
      deletePromises.push(ctx.store.delete(StakePosition, "LATEST"));
    }
  }
  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: "hypercore_spot_usdc",
    vaultType: vaultType,
    vaultName: "Spot USDC",
    vaultAddress: "",
    eventName: eventName,
    account: address,
    balance: currentState?.spotBalance || 0,
    balanceUsd: currentState?.spotBalance || 0,
    lastUpdatedAt: currentState?.lastUpdatedAt || 0n,
    lastApr: 0,
    lastRate: 1,
    // aprBreakdown: JSON.stringify([]),
    // aprTotal: JSON.stringify([]),
    // debug
    currentTime: currentTime,
    // currentTimestamp: new Date(currentTime).toISOString(),
    update: JSON.stringify(update),
    usdRate: 1,
  });
  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: "hypercore_perp_usdc",
    vaultType: vaultType,
    vaultName: "Perp USDC",
    vaultAddress: "",
    eventName: eventName,
    account: address,
    balance: currentState?.perpBalance || 0,
    balanceUsd: currentState?.perpBalance || 0,
    lastUpdatedAt: currentState?.lastUpdatedAt || 0n,
    lastApr: 0,
    lastRate: 1,
    // aprBreakdown: JSON.stringify([]),
    // aprTotal: JSON.stringify([]),
    // debug
    currentTime: currentTime,
    // currentTimestamp: new Date(currentTime).toISOString(),
    update: JSON.stringify(update),
    usdRate: 1,
  });
  for (const perpPos of currentPerpState) {
    const now = new Date(currentTime);
    const usdRate = await getPrice(ctx, perpPos.id as string, now);
    const balanceUsd = perpPos.size * (usdRate ?? 0);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: `hypercore_perp_${perpPos.id.toString().toLowerCase()}`,
      vaultType: vaultType,
      vaultName: `Perp ${perpPos.id}`,
      vaultAddress: "",
      eventName: eventName,
      account: address,
      balance: perpPos.size,
      balanceUsd: balanceUsd,
      lastUpdatedAt: perpPos.lastUpdatedAt,
      lastApr: perpPos.rate,
      lastRate: 1,
      // aprBreakdown: JSON.stringify([]),
      // aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      // currentTimestamp: new Date(currentTime).toISOString(),
      update: JSON.stringify(update),
      usdRate: usdRate,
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
      protocol_id: `hypercore_spot_${spotPos.id.toString().toLowerCase()}`,
      vaultType: vaultType,
      vaultName: `Spot ${spotPos.id}`,
      vaultAddress: "",
      eventName: eventName,
      account: address,
      balance: spotPos.balance,
      balanceUsd: balanceUsd,
      lastUpdatedAt: spotPos.lastUpdatedAt,
      lastApr: 0,
      lastRate: 1,
      // aprBreakdown: JSON.stringify([]),
      // aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      // currentTimestamp: new Date(currentTime).toISOString(),
      update: JSON.stringify(update),
      usdRate: usdRate,
    });
    spotNonUsdcValue += balanceUsd;
    if (roundToDecimals(spotPos.balance) === 0) {
      deletePromises.push(ctx.store.delete(SpotPosition, spotPos.id as string));
    }
  }
  for (const vaultPos of currentVaultBalances) {
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: `hypercore_vault_${vaultPos.id.toString().toLowerCase()}`,
      vaultType: vaultType,
      vaultName: `Vault ${vaultPos.id}`,
      vaultAddress: vaultPos.id,
      eventName: eventName,
      account: address,
      balance: vaultPos.balance,
      balanceUsd: vaultPos.balance,
      lastUpdatedAt: vaultPos.lastUpdatedAt,
      lastApr: 0,
      lastRate: 1,
      // aprBreakdown: JSON.stringify([]),
      // aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      // currentTimestamp: new Date(currentTime).toISOString(),
      update: JSON.stringify(update),
      usdRate: 1,
    });
    spotNonUsdcValue += vaultPos.balance;
    if (roundToDecimals(vaultPos.balance) === 0) {
      deletePromises.push(
        ctx.store.delete(VaultPosition, vaultPos.id as string),
      );
    }
  }

  const portfolioValue = currentPortfolio?.accountValue || 0;
  const portfolioUsdcValue = portfolioValue - spotNonUsdcValue;
  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: "hypercore_portfolio_usdc",
    vaultType: vaultType,
    vaultName: "Portfolio USDC",
    vaultAddress: "",
    eventName: eventName,
    account: address,
    balance: portfolioUsdcValue,
    balanceUsd: portfolioUsdcValue,
    lastUpdatedAt: currentPortfolio?.lastUpdatedAt || 0n,
    lastApr: 0,
    lastRate: 1,
    // aprBreakdown: JSON.stringify([]),
    // aprTotal: JSON.stringify([]),
    // debug
    currentTime: currentTime,
    // currentTimestamp: new Date(currentTime).toISOString(),
    update: JSON.stringify(update),
    usdRate: 1,
  });

  await Promise.all(deletePromises);
}
