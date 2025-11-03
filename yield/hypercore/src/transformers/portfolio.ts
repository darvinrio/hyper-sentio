import { EthContext } from "@sentio/sdk/eth";
import { PortfolioSnapshot } from "../coreTypes/portfolio.js";
import { PortfolioPosition } from "../schema/schema.js";

export async function portfolioSnapshotUpdate(
  ctx: EthContext,
  snapshot: PortfolioSnapshot,
) {
  const newPortfolioPosition = new PortfolioPosition({
    id: "LATEST",
    accountValue: snapshot.accountValue,
    pnl: snapshot.pnl,
    lastUpdatedAt: BigInt(snapshot.time),
  });
  await ctx.store.upsert(newPortfolioPosition);
}
