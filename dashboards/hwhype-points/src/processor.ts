import { EthContext, RichBlock } from "@sentio/sdk/eth";
import { ATokenProcessor, InitializedEvent } from "./types/eth/atoken.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { fetchHyperfolioPoints } from "./points/hyperfolio.js";

const HWHYPE_VAULT = HYPEREVM_TOKEN_ADDRESSES.HWHYPE

ATokenProcessor.bind({
  address: "0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c", // aUSDC
})
  .onEventInitialized(oneTimeHandler)
  .onTimeInterval(recurrringHandler, 24 * 60, 999999);

async function oneTimeHandler(event: InitializedEvent, ctx: EthContext) {
  ctx.eventLogger.emit("update_log", {
    message: "initial",
  });
}

async function recurrringHandler(block: RichBlock, ctx: EthContext) {
  const pointsBreakdown = await fetchHyperfolioPoints(HWHYPE_VAULT);

  pointsBreakdown.points.forEach((point) => {
    if (point.balance === "0") {
      return;
    }
    ctx.eventLogger.emit("hyperfolio_points", {
      name: point.name.toLowerCase(),
      // symbol: point.symbol,
      balance: point.balance,
    });
  })
}
