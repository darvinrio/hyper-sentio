import { EthChainId, EthContext, RichBlock } from "@sentio/sdk/eth";
import { ATokenProcessor, InitializedEvent } from "./types/eth/atoken.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { PerpPosition, SpotPosition, UsdcPosition } from "./schema/schema.js";
import { loadUserDataWithErrorHandling } from "./loaders/examples.js";
import { userLedgerStateUpdate } from "./transformers/ledger-updates.js";
import { twapStateUpdate } from "./transformers/twap.js";
import { userFillStateUpdate } from "./transformers/user-fills.js";
import { leverageUpdate } from "./transformers/explorer.js";
import { UserFill } from "./core_types/user-fills.js";
import { TWAP } from "./core_types/twap.js";
import { Tx } from "./core_types/user-ledger-updates.js";
import { UpdateLeverage } from "./core_types/explorer.js";

const config = configs[deploymentID];
const vaultType = "Hypercore";

const address = config.address;
ATokenProcessor.bind({
  address: "0x5F137306A1692207624FB0f012ac19fD42698756", // hyUSDH
  network: EthChainId.HYPER_EVM,
}).onEventInitialized(oneTimeHandler);
// .onTimeInterval(recurrringHandler, 4 * 60, 999999);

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
    historicalOrders,
    twapHistory,
    ledgerUpdates,
    explorerData,
    errors,
  } = await loadUserDataWithErrorHandling(ctx, address);

  const updates = [
    ...twapHistory,
    ...userFills,
    ...ledgerUpdates,
    ...explorerData,
  ].sort((a, b) => a.time - b.time);

  for (const update of updates) {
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
    logPositions(ctx, update.name, update);
  }
}

async function recurrringHandler(block: RichBlock, ctx: EthContext) {
  ctx.eventLogger.emit("update_log", {
    message: "it works",
  });
}

async function logPositions(
  ctx: EthContext,
  eventName: string,
  update: UserFill | TWAP | Tx | UpdateLeverage,
) {
  const currentTime = update.time;
  const currentState = await ctx.store.get(UsdcPosition, "LATEST");
  const currentPerpState = await ctx.store.list(PerpPosition);
  const currentSpotState = await ctx.store.list(SpotPosition);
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
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: "hypercore",
      vaultType: vaultType,
      vaultName: `PERP-${perpPos.id}`,
      vaultAddress: "",
      eventName: eventName,
      account: address,
      balance: perpPos.size,
      balanceUsd: perpPos.size,
      lastUpdatedAt: perpPos.lastUpdatedAt,
      lastApr: 0,
      lastRate: 1,
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
      // debug
      currentTime: currentTime,
      update: JSON.stringify(update),
    });
  }
  for (const spotPos of currentSpotState) {
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: "hypercore",
      vaultType: vaultType,
      vaultName: `SPOT-${spotPos.id}`,
      vaultAddress: "",
      eventName: eventName,
      account: address,
      balance: spotPos.balance,
      balanceUsd: spotPos.balance,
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
