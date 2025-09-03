import { EthContext } from "@sentio/sdk/eth";
import { fetchHyperfolioPoints } from "../helpers/hyperfolio.js";
import { PartnerPointsInfo } from "../types.js";

export async function fetchHyperlendPoints(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  try {
    const hyperfolioPoints = fetchHyperfolioPoints(address);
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
    // console.warn(`Failed to fetch Hyperlend points for ${address}:`, error.message);
    ctx.eventLogger.emit("hyperlend_fetch_error", {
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
