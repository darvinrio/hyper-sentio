import axios from "axios";
import { PartnerPointsInfo } from "../types.js";
import { EthContext } from "@sentio/sdk/eth";
import { fetchHyperfolioPoints } from "../helpers/hyperfolio.js";

interface PointsData {
  address: string;
  epochNumber: number;
  pointsEarned: number;
  epochStartTimestamp: number;
  epochEndTimestamp: number;
}

async function fetchFelixPointsFromHyperfolio(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  const hyperfolioPoints = await fetchHyperfolioPoints(ctx, address);
  const hyperfolioFelixPoints = hyperfolioPoints.points.find(
    (point) => point.name === "Felix",
  );

  const felixPoints = hyperfolioFelixPoints
    ? parseFloat(hyperfolioFelixPoints.balance)
    : 0;

  return {
    name: "felix",
    points: felixPoints,
  };
}

export async function fetchFelixPoints(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  try {
    const response = await axios.get<PointsData[]>(
      `https://www.usefelix.xyz/api/points/${address}`,
      {
        timeout: 10000, // 10 second timeout
        headers: {
          accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
          "accept-language": "en-GB,en;q=0.9",
          priority: "u=0, i",
          "sec-ch-ua":
            '"Not;A=Brand";v="99", "Brave";v="139", "Chromium";v="139"',
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-platform": '"macOS"',
          "sec-fetch-dest": "document",
          "sec-fetch-mode": "navigate",
          "sec-fetch-site": "none",
          "sec-fetch-user": "?1",
          "sec-gpc": "1",
          "upgrade-insecure-requests": "1",
          "user-agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36",
        },
      },
    );

    const totalPoints = response.data.reduce(
      (acc, curr) => acc + curr.pointsEarned,
      0,
    );

    return {
      name: "felix",
      points: totalPoints,
    };
  } catch (error) {
    ctx.eventLogger.emit("fetch_error", {
      src: "felix_primary",
      targetAddress: address,
      error: JSON.stringify((error as Error).message),
    });

    // Fallback to Hyperfolio API
    try {
      return await fetchFelixPointsFromHyperfolio(ctx, address);
    } catch (fallbackError) {
      ctx.eventLogger.emit("fetch_error", {
        src: "felix_fallback",
        targetAddress: address,
        error: JSON.stringify((fallbackError as Error).message),
      });

      // Return zero points instead of throwing to prevent processor crash
      return {
        name: "felix",
        points: 0,
      };
    }
  }
}
