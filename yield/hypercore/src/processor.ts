import { EthChainId, EthContext, RichBlock } from "@sentio/sdk/eth";
import { ATokenProcessor, InitializedEvent } from "./types/eth/atoken.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import {
  lastUpdate,
  PerpPosition,
  SpotPosition,
  StakePosition,
  UsdcPosition,
} from "./schema/schema.js";
import { loadUserDataWithErrorHandling } from "./loaders/examples.js";
import { userLedgerStateUpdate } from "./transformers/ledgerUpdates.js";
import { twapStateUpdate } from "./transformers/twap.js";
import { userFillStateUpdate } from "./transformers/userFills.js";
import { leverageUpdate } from "./transformers/explorer.js";
import { UserFill } from "./coreTypes/userFills.js";
import { TWAP } from "./coreTypes/twap.js";
import { Tx } from "./coreTypes/userledgerUpdates.js";
import { UpdateLeverage } from "./coreTypes/explorer.js";
import { TimeInterval } from "./coreTypes/timeInterval.js";
import { getTimeIntervals } from "./loaders/timeInterval.js";
import { userFundingStateUpdate } from "./transformers/funding.js";
import { UserFunding } from "./coreTypes/userFunding.js";
import { getPrice } from "./price.js";
import { userStakeRewardStateUpdate } from "./transformers/delegatorRewards.js";
import { DelegatorRewards } from "./coreTypes/delegatorRewards.js";
import { Updates } from "./types.js";

const config = configs[deploymentID];
const vaultType = "Hypercore";

const address = config.address;
ATokenProcessor.bind({
  address: "0x5F137306A1692207624FB0f012ac19fD42698756", // hyUSDH
  network: EthChainId.HYPER_EVM,
})
  .onEventInitialized(oneTimeHandler)
  .onTimeInterval(recurrringHandler, 1 * 60, 999999);

async function oneTimeHandler(event: InitializedEvent, ctx: EthContext) {
  const initUsdcPosition = new UsdcPosition({
    id: "LATEST",
    perpBalance: 0,
    spotBalance: 0,
    lastUpdatedAt: 0n,
  });
  await ctx.store.upsert(initUsdcPosition);

  const {
    userFills,
    userFunding,
    // historicalOrders,
    twapHistory,
    ledgerUpdates,
    explorerData,
    delegatorRewards,
    errors,
  } = await loadUserDataWithErrorHandling(ctx, address);

  const currentTime = Date.now();
  const lastUpdateObj = new lastUpdate({
    id: "LATEST",
    timestamp: BigInt(currentTime),
  });
  await ctx.store.upsert(lastUpdateObj);

  ctx.eventLogger.emit("data_load_summary", {
    userFills: userFills.length,
    userFunding: userFunding.length,
    // historicalOrders: historicalOrders.length,
    twapHistory: twapHistory.length,
    ledgerUpdates: ledgerUpdates.length,
    explorerData: explorerData.length,
    errors: errors.length,
  });

  // Combine all updates to find min and max times
  const allUpdates = [
    ...twapHistory,
    ...userFunding,
    ...userFills,
    ...ledgerUpdates,
    ...delegatorRewards,
    ...explorerData,
  ];

  // Find min and max times
  const minTime = Math.min(...allUpdates.map((u) => u.time));
  const maxTime = Math.max(...allUpdates.map((u) => u.time));

  ctx.eventLogger.emit("time_range", {
    minTime: minTime,
    maxTime: maxTime,
    minTimeDate: new Date(minTime).toISOString(),
    maxTimeDate: new Date(maxTime).toISOString(),
  });

  // Generate time intervals (4 hours)
  const timeIntervals = getTimeIntervals(ctx, minTime, maxTime, 4);

  ctx.eventLogger.emit("time_intervals_summary", {
    count: timeIntervals.length,
    intervalHours: 4,
  });

  const finalTimeInterval: TimeInterval = {
    name: "TimeInterval",
    time: currentTime,
  };
  timeIntervals.push(finalTimeInterval);

  const updates = [
    ...twapHistory,
    ...userFills,
    ...userFunding,
    ...ledgerUpdates,
    ...explorerData,
    ...delegatorRewards,
    ...timeIntervals,
  ];

  await handleUpdates(ctx, updates);
}

async function handleUpdates(ctx: EthContext, updates: Updates[]) {
  const sortedUpdates = updates.sort((a, b) => a.time - b.time);

  for (const update of sortedUpdates) {
    ctx.eventLogger.emit("update_log", {
      name: update.name,
      time: update.time.toString(),
      update: JSON.stringify(update),
    });
    if (update.name === "Tx") {
      await userLedgerStateUpdate(ctx, update);
    }
    if (update.name === "TWAP") {
      await twapStateUpdate(ctx, update);
    }
    if (update.name === "UserFill") {
      await userFillStateUpdate(ctx, update);
    }
    if (update.name === "updateLeverage") {
      await leverageUpdate(ctx, update);
    }
    if (update.name === "UserFunding") {
      await userFundingStateUpdate(ctx, update);
    }
    if (update.name === "DelegatorRewards") {
      await userStakeRewardStateUpdate(ctx, update);
    }
    if (update.name === "TimeInterval") {
      // TimeInterval events don't need state updates, just logging
    }
    await logPositions(ctx, update.name, update);
  }
}

async function recurrringHandler(block: RichBlock, ctx: EthContext) {
  const {
    userFills,
    userFunding,
    // historicalOrders,
    twapHistory,
    ledgerUpdates,
    explorerData,
    delegatorRewards,
    errors,
  } = await loadUserDataWithErrorHandling(ctx, address);

  const lastUpdateObj = await ctx.store.get(lastUpdate, "LATEST");
  if (!lastUpdateObj) {
    ctx.eventLogger.emit("error", {
      message: "No last update found in store during recurring handler",
    });
    return;
  }
  const currentTime = Date.now();
  const lastestUpdateObj = new lastUpdate({
    id: "LATEST",
    timestamp: BigInt(currentTime),
  });
  await ctx.store.upsert(lastestUpdateObj);

  ctx.eventLogger.emit("data_load_summary", {
    userFills: userFills.length,
    userFunding: userFunding.length,
    // historicalOrders: historicalOrders.length,
    twapHistory: twapHistory.length,
    ledgerUpdates: ledgerUpdates.length,
    explorerData: explorerData.length,
    errors: errors.length,
  });

  const timeIntervals: TimeInterval[] = [];
  const finalTimeInterval: TimeInterval = {
    name: "TimeInterval",
    time: currentTime,
  };
  timeIntervals.push(finalTimeInterval);

  const updates = [
    ...twapHistory,
    ...userFills,
    ...userFunding,
    ...ledgerUpdates,
    ...explorerData,
    ...delegatorRewards,
    ...timeIntervals,
  ].filter((u) => u.time > Number(lastUpdateObj.timestamp));

  await handleUpdates(ctx, updates);
}

async function logPositions(
  ctx: EthContext,
  eventName: string,
  update: Updates,
) {
  const currentTime = update.time;
  const currentState = await ctx.store.get(UsdcPosition, "LATEST");
  const currentPerpState = await ctx.store.list(PerpPosition);
  const currentSpotState = await ctx.store.list(SpotPosition);
  const currentStakeState = await ctx.store.get(StakePosition, "LATEST");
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
  }
}
