import axios from "axios";
import { PartnerPointsInfo } from "../types.js";

interface PointsData {
  address: string;
  epochNumber: number;
  pointsEarned: number;
  epochStartTimestamp: number;
  epochEndTimestamp: number;
}

export async function fetchFelixPoints(
  address: string,
): Promise<PartnerPointsInfo> {
  const response = await axios.get<PointsData[]>(
    `https://www.usefelix.xyz/api/points/${address}`,
  );

  const totalPoints = response.data.reduce(
    (acc, curr) => acc + curr.pointsEarned,
    0,
  );

  return {
    name: "felix",
    points: totalPoints,
  };
}
