import { EthContext, RichBlock } from "@sentio/sdk/eth";
import { ATokenProcessor, InitializedEvent } from "./types/eth/atoken.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { fetchFelixPoints } from "./points/felix.js";
import { fetchHyperlendPoints } from "./points/hyperlend.js";
import { fetchHyperfolioPoints } from "./helpers/hyperfolio.js";
import { fetchHypurrfiPoints } from "./points/hypurrfi.js";

const HWHYPE_VAULT = HYPEREVM_TOKEN_ADDRESSES.HWHYPE;

ATokenProcessor.bind({
  address: "0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c", // aUSDC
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
  // const hyperFolioPoints = await fetchHyperfolioPoints(ctx, HWHYPE_VAULT);
  // const points = hyperFolioPoints.points.map((p) => ({
  //   name: p.name,
  //   // symbol: p.symbol,
  //   points: Number(p.balance),
  // }));

  const points = await Promise.all([
    fetchFelixPoints(ctx, HWHYPE_VAULT),
    fetchHyperlendPoints(ctx, HWHYPE_VAULT),
    fetchHypurrfiPoints(ctx, HWHYPE_VAULT),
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
