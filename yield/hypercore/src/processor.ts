import { EthContext, RichBlock } from "@sentio/sdk/eth";
import { ATokenProcessor, InitializedEvent } from "./types/eth/atoken.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { PerpPosition, SpotPosition, UsdcPosition } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { loadUserDataWithErrorHandling } from "./loaders/examples.js";

const config = configs[deploymentID];
const vaultType = "Hypercore";

const address = config.address;
ATokenProcessor.bind({
  address: "0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c", // aUSDC
})
  .onEventInitialized(oneTimeHandler)
  .onTimeInterval(recurrringHandler, 4 * 60, 999999);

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
  } = await loadUserDataWithErrorHandling(address);

  const updates = [
    ...twapHistory,
    ...userFills,
    ...ledgerUpdates,
    ...explorerData,
  ].sort((a, b) => a.time - b.time);

  for (const update of updates) {
  }
}

async function recurrringHandler(block: RichBlock, ctx: EthContext) {
  ctx.eventLogger.emit("update_log", {
    message: "it works",
  });
}
