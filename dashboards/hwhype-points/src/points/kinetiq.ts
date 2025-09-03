import { EthContext } from "@sentio/sdk/eth";
import axios from "axios";
import { PartnerPointsInfo } from "../types.js";

interface PointsData {
  address: string;
  points: number;
  rank?: number;
  tier: number;
}

export async function fetchKinetiqPoints(
  ctx: EthContext,
  address: string,
): Promise<PartnerPointsInfo> {
  try {
    const response = await axios.get<PointsData[]>(
      `https://kinetiq.xyz/api/points/${address}?chainId=999`,
    );

    const totalPoints = response.data.reduce(
      (acc, curr) => acc + curr.points,
      0,
    );

    return {
      name: "kinetiq",
      points: totalPoints,
    };
  } catch (error) {
    ctx.eventLogger.emit("fetch_error", {
      src: "kinetiq",
      targetAddress: address,
      error: JSON.stringify((error as Error).message),
    });
    // Return zero points instead of throwing to prevent processor crash
    return {
      name: "kinetiq",
      points: 0,
    };
  }
}
