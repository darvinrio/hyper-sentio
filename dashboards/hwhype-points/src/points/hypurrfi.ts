import { EthContext } from "@sentio/sdk/eth";
import axios from "axios";
import { PartnerPointsInfo } from "../types.js";
import { fetchHyperfolioPoints } from "../helpers/hyperfolio.js";

interface HypurrfiTiers {
  [key: string]: string;
}

interface HypurrfiResultData {
  address: string;
  affiliate_code: string | null;
  total_amount: number;
  rank: number;
  total_attributions: number;
  tiers: HypurrfiTiers;
}

interface HypurrfiApiResponse {
  total_results: number;
  page: number;
  page_size: number;
  results: HypurrfiResultData[];
  calculated_at: string;
}

async function fetchHypurrfiPointsFromHyperfolio(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  const hyperfolioPoints = await fetchHyperfolioPoints(ctx, address);
  const hyperfolioHypurrfiPoints = hyperfolioPoints.points.find(
    (point) => point.name === "Hypurrfi",
  );

  const hypurrfiPoints = hyperfolioHypurrfiPoints
    ? parseFloat(hyperfolioHypurrfiPoints.balance)
    : 0;

  return {
    name: "hypurrfi",
    points: hypurrfiPoints,
  };
}

export async function fetchHypurrfiPoints(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  try {
    const response = await axios.get<HypurrfiApiResponse>(
      `https://app.hypurr.fi/api/points?address=${address}`,
      {
        timeout: 10000, // 10 second timeout
        headers: {
          accept: "application/json",
          "user-agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36",
        },
      },
    );

    const hypurrfiPoints = response.data.results?.[0]?.total_amount || 0;

    return {
      name: "hypurrfi",
      points: hypurrfiPoints,
    };
  } catch (error) {
    ctx.eventLogger.emit("fetch_error", {
      src: "hypurrfi_primary",
      targetAddress: address,
      error: JSON.stringify((error as Error).message),
    });

    // Fallback to Hyperfolio API
    try {
      ctx.eventLogger.emit("fallback_attempt", {
        src: "hypurrfi_hyperfolio_fallback",
        targetAddress: address,
      });

      return await fetchHypurrfiPointsFromHyperfolio(ctx, address);
    } catch (fallbackError) {
      ctx.eventLogger.emit("fetch_error", {
        src: "hypurrfi_fallback",
        targetAddress: address,
        error: JSON.stringify((fallbackError as Error).message),
      });

      // Return zero points instead of throwing to prevent processor crash
      return {
        name: "hypurrfi",
        points: 0,
      };
    }
  }
}
