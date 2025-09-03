import { fetchHyperfolioPoints } from "./hyperfolio.js";
import { PartnerPointsInfo } from "../types.js";

export async function fetchHyperlendPoints(
  address: string,
): Promise<PartnerPointsInfo> {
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
}
