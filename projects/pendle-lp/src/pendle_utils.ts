import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { deploymentID } from "./deployment.js";
import { getPendleMarketV3ContractOnContext } from "./types/eth/pendlemarketv3.js";
import { configs } from "./config.js";

export async function getPTRate(
  ctx: EthContext,
  pt: string,
  market: string,
  expiry: Number,
): Promise<BigDecimal> {
  const marketContract = getPendleMarketV3ContractOnContext(ctx, market);

  // Fetch the lastLnImpliedRate from the storage
  const { lastLnImpliedRate } = await marketContract._storage();

  // Fetch the expiry timestamp
  const expiryTimestamp = await marketContract.expiry();

  // Get the current timestamp
  const currentTimestamp = ctx.timestamp.getTime() / 1000;

  if (expiryTimestamp < currentTimestamp) {
    return BigDecimal(1);
  }
  // Calculate time to expiry as a bigint
  const timeToExpiry =
    BigInt(expiryTimestamp) - BigInt(Math.floor(currentTimestamp));

  // Calculate the exponential factor
  const lastLnImpliedRateBD = lastLnImpliedRate.scaleDown(18);
  const timeToExpiryInYears = Number(timeToExpiry) / (365 * 86400);
  const rt = Math.exp(lastLnImpliedRateBD.toNumber() * timeToExpiryInYears);

  // Calculate the PT to underlying asset ratio
  const ptToUnderlying = 1 / rt;
  // console.log("ptToUnderlying", ptToUnderlying.toString());
  return BigDecimal(ptToUnderlying);
}

export async function getYTPrice(ctx: EthContext, token: string) {
  //Not sure if I need to add expiry check (i think the yield goes to PT directly after expiry)
  const currentTime = ctx.timestamp.getTime();
  const pendleConfig = configs[deploymentID];
  const { PT, LP, expiry } = pendleConfig;
  const ptPrice = await getPTRate(ctx, PT, LP, expiry);
  return BigDecimal(1).minus(ptPrice);
}
