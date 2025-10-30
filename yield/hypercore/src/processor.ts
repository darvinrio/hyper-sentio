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
import { generateTimeIntervalsFromUpdates } from "./loaders/timeInterval.js";
import { userFundingStateUpdate } from "./transformers/funding.js";
import { userStakeRewardStateUpdate } from "./transformers/delegatorRewards.js";
import { Updates } from "./types.js";
import { logPositions } from "./logger.js";
import { portfolioSnapshotUpdate } from "./transformers/portfolio.js";

const config = configs[deploymentID];
const vaultType = "Hypercore";

const address = config.address;
ATokenProcessor.bind({
  address: "0x5F137306A1692207624FB0f012ac19fD42698756", // hyUSDH
  network: EthChainId.HYPER_EVM,
})
  .onEventInitialized(oneTimeHandler)
  .onTimeInterval(recurrringHandler, 1 * 60, 999999);

async function initializeStore(ctx: EthContext) {
  const initUsdcPosition = new UsdcPosition({
    id: "LATEST",
    perpBalance: 0,
    spotBalance: 0,
    lastUpdatedAt: 0n,
  });
  await ctx.store.upsert(initUsdcPosition);
}

async function loadAndProcessData(
  ctx: EthContext,
  startTime?: number,
): Promise<void> {
  const isInitialLoad = !startTime;

  const {
    userFillsByTime,
    userFunding,
    twapHistory,
    ledgerUpdates,
    explorerData,
    delegatorRewards,
    portfolio,
    errors,
  } = await loadUserDataWithErrorHandling(
    ctx,
    address,
    startTime ? { startTime } : undefined,
  );

  const currentTime = Date.now();
  const lastUpdateObj = new lastUpdate({
    id: "LATEST",
    timestamp: BigInt(currentTime),
  });
  await ctx.store.upsert(lastUpdateObj);

  ctx.eventLogger.emit("data_load_summary", {
    userFills: userFillsByTime.length,
    userFunding: userFunding.length,
    twapHistory: twapHistory.length,
    ledgerUpdates: ledgerUpdates.length,
    explorerData: explorerData.length,
    delegatorRewards: delegatorRewards.length,
    portfolio: portfolio.length,
    errors: errors.length,
  });

  const allUpdates: Updates[] = [
    ...twapHistory,
    ...userFunding,
    ...userFillsByTime,
    ...ledgerUpdates,
    ...delegatorRewards,
    ...portfolio,
    ...explorerData,
  ];

  const timeIntervals = generateTimeIntervalsFromUpdates(
    ctx,
    allUpdates,
    isInitialLoad,
    4,
  );

  const updates = [...allUpdates, ...timeIntervals].filter(
    (u) => !startTime || u.time > startTime,
  );

  await handleUpdates(ctx, updates);
}

async function oneTimeHandler(event: InitializedEvent, ctx: EthContext) {
  await initializeStore(ctx);
  await loadAndProcessData(ctx);
}

async function handleUpdates(ctx: EthContext, updates: Updates[]) {
  const sortedUpdates = updates.sort((a, b) => a.time - b.time);

  for (const update of sortedUpdates) {
    ctx.eventLogger.emit("update_log", {
      name: update.name,
      time: update.time.toString(),
      update: JSON.stringify(update),
    });

    switch (update.name) {
      case "Tx":
        await userLedgerStateUpdate(ctx, update);
        break;
      case "TWAP":
        await twapStateUpdate(ctx, update);
        break;
      case "UserFill":
        await userFillStateUpdate(ctx, update);
        break;
      case "updateLeverage":
        await leverageUpdate(ctx, update);
        break;
      case "UserFunding":
        await userFundingStateUpdate(ctx, update);
        break;
      case "DelegatorRewards":
        await userStakeRewardStateUpdate(ctx, update);
        break;
      case "PortfolioSnapshot":
        await portfolioSnapshotUpdate(ctx, update);
        break;
      case "TimeInterval":
        // TimeInterval events don't need state updates, just logging
        break;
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

  await loadAndProcessData(ctx, Number(lastUpdateObj.timestamp));
}
