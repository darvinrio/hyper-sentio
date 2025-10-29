import { EthChainId, EthContext, RichBlock } from "@sentio/sdk/eth";
import { ATokenProcessor, InitializedEvent } from "./types/eth/atoken.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { lastUpdate, UsdcPosition } from "./schema/schema.js";
import { loadUserDataWithErrorHandling } from "./loaders/examples.js";
import { userLedgerStateUpdate } from "./transformers/ledgerUpdates.js";
import { twapStateUpdate } from "./transformers/twap.js";
import { userFillStateUpdate } from "./transformers/userFills.js";
import { leverageUpdate } from "./transformers/explorer.js";
import { TimeInterval } from "./coreTypes/timeInterval.js";
import { getTimeIntervals } from "./loaders/timeInterval.js";
import { userFundingStateUpdate } from "./transformers/funding.js";
import { userStakeRewardStateUpdate } from "./transformers/delegatorRewards.js";
import { Updates } from "./types.js";
import { logPositions } from "./logger.js";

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
    userFillsByTime,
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
    userFills: userFillsByTime.length,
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
    ...userFillsByTime,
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
    ...userFillsByTime,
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
  const lastUpdateObj = await ctx.store.get(lastUpdate, "LATEST");
  if (!lastUpdateObj) {
    ctx.eventLogger.emit("error", {
      message: "No last update found in store during recurring handler",
    });
    return;
  }

  const {
    userFillsByTime,
    userFunding,
    // historicalOrders,
    twapHistory,
    ledgerUpdates,
    explorerData,
    delegatorRewards,
    errors,
  } = await loadUserDataWithErrorHandling(ctx, address, {
    startTime: Number(lastUpdateObj.timestamp),
  });

  const currentTime = Date.now();
  const lastestUpdateObj = new lastUpdate({
    id: "LATEST",
    timestamp: BigInt(currentTime),
  });
  await ctx.store.upsert(lastestUpdateObj);

  ctx.eventLogger.emit("data_load_summary", {
    userFills: userFillsByTime.length,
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
    ...userFillsByTime,
    ...userFunding,
    ...ledgerUpdates,
    ...explorerData,
    ...delegatorRewards,
    ...timeIntervals,
  ].filter((u) => u.time > Number(lastUpdateObj.timestamp));

  await handleUpdates(ctx, updates);
}
