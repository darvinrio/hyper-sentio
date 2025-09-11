import { EthContext } from "@sentio/sdk/eth";
import { PartnerPointsInfo } from "../types.js";
import { HYPERLEND_APIKEY } from "../constants.js";
import { fetchHyperfolioPoints } from "../helpers/hyperfolio.js";

interface HyperlendHistoryEntry {
  start: number;
  end: number;
  totalPoints: string;
  referralPoints: string;
}

interface HyperlendRewardData {
  address: string;
  rewards: number;
  lastTimestamp: number;
  tvl_in_usd: number;
  history: HyperlendHistoryEntry[];
}

interface HyperlendApiResponse {
  error: boolean;
  data: HyperlendRewardData[];
}

async function fetchHyperlendPointsFromHyperfolio(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  const hyperfolioPoints = await fetchHyperfolioPoints(ctx, address);
  const hyperfolioHyperlendPoints = hyperfolioPoints.points.find(
    (point) => point.name === "Hyperlend",
  );

  const hyperlendPoints = hyperfolioHyperlendPoints
    ? parseFloat(hyperfolioHyperlendPoints.balance)
    : 0;

  return {
    name: "hyperlend",
    points: hyperlendPoints,
  };
}

export async function fetchHyperlendPoints(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  try {
    const response = await fetch(
      `https://api.hyperlend.finance/privatePoints/rewards?addresses=${address}&apiKey=${HYPERLEND_APIKEY}`,
    );
    const data: HyperlendApiResponse = await response.json();

    const hyperlendPoints =
      data.error === false && data.data?.[0]?.rewards
        ? data.data[0].rewards
        : 0;

    return {
      name: "hyperlend",
      points: hyperlendPoints,
    };
  } catch (error) {
    ctx.eventLogger.emit("fetch_error", {
      src: "hyperlend_primary",
      targetAddress: address,
      error: JSON.stringify((error as Error).message),
    });

    // Fallback to Hyperfolio API
    try {
      return await fetchHyperlendPointsFromHyperfolio(ctx, address);
    } catch (fallbackError) {
      ctx.eventLogger.emit("fetch_error", {
        src: "hyperlend_fallback",
        targetAddress: address,
        error: JSON.stringify((fallbackError as Error).message),
      });

      // Return zero points instead of throwing to prevent processor crash
      return {
        name: "hyperlend",
        points: 0,
      };
    }
  }
}
