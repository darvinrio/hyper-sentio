import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getMorphoContractOnContext } from "./types/eth/morpho.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { wTaylorCompounded } from "./morphoUtils.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { SingleAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { MorphoState } from "./schema/schema.js";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);

export async function logMarketRates(
  ctx: EthContext,
  eventName: string,
  marketId: string,
  borrowRate: bigint,
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);

  const morphoBlueContract = getMorphoContractOnContext(ctx, config.morphoBlue);
  const [marketState, marketParams] = await Promise.all([
    morphoBlueContract.market(marketId),
    morphoBlueContract.idToMarketParams(marketId),
  ]);
  const {
    totalSupplyAssets,
    totalSupplyShares,
    totalBorrowAssets,
    totalBorrowShares,
    lastUpdate,
    fee,
  } = marketState;

  const loanAssetAddress = marketParams.loanToken;
  const loanAsset = config.whitelistedAssets.find(
    (token) => token.address === loanAssetAddress,
  );
  if (!loanAsset) {
    ctx.eventLogger.emit("missing_loan_asset", {
      marketId: marketId,
      loanAsset: loanAssetAddress,
      severity: LogLevel.ERROR,
    });
    return;
  }
  const totalBorrow = BigInt(totalBorrowAssets).scaleDown(loanAsset.decimals);
  const totalSupply = BigInt(totalSupplyAssets).scaleDown(loanAsset.decimals);
  const borrowShares = BigInt(totalBorrowShares).scaleDown(
    loanAsset.decimals + 6,
  );
  const supplyShares = BigInt(totalSupplyShares).scaleDown(
    loanAsset.decimals + 6,
  );

  const loanToSharesRatio = borrowShares.eq(0)
    ? BigDecimal(0)
    : totalBorrow.div(borrowShares);
  const supplyToSharesRatio = supplyShares.eq(0)
    ? BigDecimal(0)
    : totalSupply.div(supplyShares);
  const utilization = supplyShares.eq(0)
    ? BigDecimal(0)
    : borrowShares.div(supplyShares);
  const feeScaled = fee.scaleDown(18);

  const borrowAPY = wTaylorCompounded(borrowRate, BigInt(365 * 24 * 60 * 60))
    .scaleDown(18)
    .times(100);
  const supplyAPY = borrowAPY
    .times(utilization)
    .times(BigDecimal(1).minus(feeScaled));

  const usdPrice = await getUsdExchangeRate(ctx, loanAsset);
  const underlyingApr = await getAPR(ctx, loanAsset);

  const supplyAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE" as const,
      aprMetadata: AprMetaDataId.morpho_supply,
      apr: bigD2Num(supplyAPY),
    },
    {
      aprType: "SINGLE" as const,
      aprMetadata: loanAsset.symbol ?? "",
      apr: bigD2Num(underlyingApr),
    },
  ].filter((item) => item.apr !== 0);
  const borrowAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE" as const,
      aprMetadata: AprMetaDataId.morpho_borrow,
      apr: bigD2Num(borrowAPY.negated()),
    },
    {
      aprType: "SINGLE" as const,
      aprMetadata: loanAsset.symbol ?? "",
      apr: bigD2Num(underlyingApr.negated()),
    },
  ].filter((item) => item.apr !== 0);

  const vaultName =
    "Morpho " + loanAsset.symbol + " " + marketId.substring(0, 6);
  const protocolId =
    "morpho_" +
    loanAsset.symbol?.toLowerCase() +
    "_" +
    marketId.toLowerCase() +
    "_" +
    ctx.chainId;

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: "MorphoMarket",
    vaultName: vaultName,
    vaultAddress: config.morphoBlue,
    oracleAddress: config.morphoBlue,
    eventName: eventName,
    lastUpdatedAt: Number(now),
    lastApr: supplyAPY,
    lastRate: supplyToSharesRatio,
    supply: totalSupply,
    usdSupply: totalSupply.times(usdPrice),
    aprBreakdown: JSON.stringify(supplyAprs),
    aprTotal: JSON.stringify(sumAprOutputArray(supplyAprs)),

    // Additional fields for Morpho UI
    debt: totalBorrow,
    borrowSharePrice: loanToSharesRatio,
    supplySharePrice: supplyToSharesRatio,
    underlyingSharePrice: BigDecimal(1),
    borrowAprBreakdown: JSON.stringify(borrowAprs),
    borrowAprTotal: JSON.stringify(sumAprOutputArray(borrowAprs)),
  });

  const morphoState = new MorphoState({
    id: marketId,
    updatedAt: now,
    usdPrice: usdPrice,
    loanAsset: loanAsset.address,
    supplyApy: supplyAPY,
    borrowApy: borrowAPY,
    loanToSharesRatio: loanToSharesRatio,
    supplyToSharesRatio: supplyToSharesRatio,
    borrowRate: borrowRate,
  });
  await ctx.store.upsert(morphoState);
}

export async function logAllMarketRates(ctx: EthContext, eventName: string) {
  const states = await ctx.store.list(MorphoState);
  states.map(async (state) => {
    await logMarketRates(ctx, eventName, state.id as string, state.borrowRate);
  });
}
