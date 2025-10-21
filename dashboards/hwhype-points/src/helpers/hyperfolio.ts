import { EthContext } from "@sentio/sdk/eth";
import axios from "axios";

interface PointData {
  name: string;
  symbol: string;
  balance: string;
  usdValue: number;
  image_url: string;
  description: string;
}

interface HyperbeatResponse {
  points: PointData[];
}

export async function fetchHyperfolioPoints(
  ctx: EthContext,
  address: string,
): Promise<HyperbeatResponse> {
  try {
    const response = await axios.get<HyperbeatResponse>(
      `https://app.hyperbeat.org/api/hyperfolio/points?address=${address}`,
    );
    return response.data;
  } catch (error) {
    ctx.eventLogger.emit("fetch_error", {
      src: "hyperfolio",
      targetAddress: address,
      error: JSON.stringify((error as Error).message),
    });
    // Return zero points instead of throwing to prevent processor crash
    return {
      points: [],
    };
  }
}
