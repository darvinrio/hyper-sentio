import { EthContext, RichBlock } from "@sentio/sdk/eth";
import { ATokenProcessor, InitializedEvent } from "./types/eth/atoken.js";
import { fetchFelixPoints } from "./points/felix.js";
import { fetchHyperlendPoints } from "./points/hyperlend.js";
import { fetchHypurrfiPoints } from "./points/hypurrfi.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";

const config = configs[deploymentID];
const VAULT = config.vault;

ATokenProcessor.bind({
  address: "0x38C503a438185cDE29b5cF4dC1442FD6F074F1cc", // aPT
})
  .onEventInitialized(oneTimeHandler)
  .onTimeInterval(recurrringHandler, 4 * 60, 999999);

async function oneTimeHandler(event: InitializedEvent, ctx: EthContext) {
  await logPoints(ctx);
}

async function recurrringHandler(block: RichBlock, ctx: EthContext) {
  await logPoints(ctx);
}

async function logPoints(ctx: EthContext) {
  // const hyperFolioPoints = await fetchHyperfolioPoints(ctx, VAULT);
  // const points = hyperFolioPoints.points.map((p) => ({
  //   name: p.name,
  //   // symbol: p.symbol,
  //   points: Number(p.balance),
  // }));

  const points = await Promise.all([
    fetchFelixPoints(ctx, VAULT),
    fetchHyperlendPoints(ctx, VAULT),
    fetchHypurrfiPoints(ctx, VAULT),
  ]);

  points.forEach((point) => {
    if (point.points === 0) {
      return;
    }
    ctx.eventLogger.emit("integration_points", {
      name: point.name.toLowerCase(),
      // symbol: point.symbol,
      points: point.points,
    });
  });
}
