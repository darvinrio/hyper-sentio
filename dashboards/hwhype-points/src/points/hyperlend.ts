import { EthContext } from "@sentio/sdk/eth";
import { fetchHyperfolioPoints } from "../helpers/hyperfolio.js";
import { PartnerPointsInfo } from "../types.js";

export async function fetchHyperlendPoints(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  try {
    const hyperfolioPoints = fetchHyperfolioPoints(ctx, address);
    const hyperfolioHyperlendPoints = (await hyperfolioPoints).points.find(
      (point) => point.name === "Hyperlend",
    );

    const hyperlendPoints = hyperfolioHyperlendPoints
      ? parseFloat(hyperfolioHyperlendPoints.balance)
      : 0;
    return {
      name: "hyperlend",
      points: hyperlendPoints,
    };
  } catch (error) {
    ctx.eventLogger.emit("fetch_error", {
      src: "hyperlend",
      address: address,
      error: JSON.stringify((error as Error).message),
    });
    // Return zero points instead of throwing to prevent processor crash
    return {
      name: "hyperlend",
      points: 0,
    };
  }
}
