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

export async function logOneAddressMarket(
  ctx: EthContext,
  eventName: string,
  marketId: string,
  address: string,
) {
  const morphoBlueContract = getMorphoContractOnContext(ctx, config.morphoBlue);
  const positions = await morphoBlueContract.position(marketId, address);
  const marketInfo = await ctx.store.get(MorphoState, marketId);
  if (!marketInfo) {
    ctx.eventLogger.emit("missing_market_info", {
      marketId: marketId,
      severity: LogLevel.ERROR,
    });
    return;
  }
  const now = BigInt(ctx.timestamp.getTime() / 1000);

  const supplyBalance = positions.supplyShares.scaleDown(
    marketInfo.loanDecimals + 6n,
  ).times(
    marketInfo.supplyToSharesRatio,
  );
  const borrowBalance = positions.borrowShares.scaleDown(
    marketInfo.loanDecimals + 6n,
  ).times(marketInfo.loanToSharesRatio);
  const collateralBalance = positions.collateral.scaleDown(
    marketInfo.collateralDecimals
  )

  const supplyUsd = supplyBalance.times(marketInfo.loanUsdPrice);
  const borrowUsd = borrowBalance.times(marketInfo.loanUsdPrice);
  const collateralUsd = collateralBalance.times(marketInfo.collateralUsdPrice);

  const supplyApr = marketInfo.supplyApy;
  const borrowApr = marketInfo.borrowApy;
  const collateralApr = BigDecimal(0); // No APR for collateral

  const supplyRate = marketInfo.supplyToSharesRatio;
  const borrowRate = marketInfo.loanToSharesRatio;
  const collateralRate = BigDecimal(1); // No rate change for collateral

  

  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: marketInfo.protocolId,
    vaultType: "MorphoMarket",
    vaultName: marketInfo.vaultName,
    vaultAddress: config.morphoBlue,
    eventName: eventName,
    account: address,
    balance: balanceScaled,
    balanceUsd: usdBalance,
    lastUpdatedAt: Number(now),
    lastApr: ptApr,
    lastRate: rate,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),
  });

}

export async function logMarketRates(
  ctx: EthContext,
  eventName: string,
  marketId: string,
  borrowRate: bigint,
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const morphoBlueContract = getMorphoContractOnContext(ctx, config.morphoBlue);
  const morphoState = await ctx.store.get(MorphoState, marketId);
  if (!morphoState) {
    return;
  }
  const [marketState] = await Promise.all([
    morphoBlueContract.market(marketId),
  ]);
  const {
    totalSupplyAssets,
    totalSupplyShares,
    totalBorrowAssets,
    totalBorrowShares,
    lastUpdate,
    fee,
  } = marketState;

  const { loanDecimals, loanAsset, loanSymbol } = morphoState;

  const totalBorrow = BigInt(totalBorrowAssets).scaleDown(loanDecimals);
  const totalSupply = BigInt(totalSupplyAssets).scaleDown(loanDecimals);
  const borrowShares = BigInt(totalBorrowShares).scaleDown(loanDecimals + 6n);
  const supplyShares = BigInt(totalSupplyShares).scaleDown(loanDecimals + 6n);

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
  const underlyingApr = await getAPR(ctx, loanAsset, Number(loanDecimals));

  const supplyAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE" as const,
      aprMetadata: AprMetaDataId.morpho_supply,
      apr: bigD2Num(supplyAPY),
    },
    {
      aprType: "SINGLE" as const,
      aprMetadata: loanSymbol ?? "",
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
      aprMetadata: loanSymbol ?? "",
      apr: bigD2Num(underlyingApr.negated()),
    },
  ].filter((item) => item.apr !== 0);

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: morphoState.protocolId,
    vaultType: "MorphoMarket",
    vaultName: morphoState.vaultName,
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

  const newMorphoState = new MorphoState({
    id: marketId,
    updatedAt: now,
    vaultName: morphoState.vaultName,
    protocolId: morphoState.protocolId,
    collateralAsset: morphoState.collateralAsset,
    collateralDecimals: morphoState.collateralDecimals,
    collateralSymbol: morphoState.collateralSymbol,
    loanAsset: morphoState.loanAsset,
    loanDecimals: morphoState.loanDecimals,
    loanSymbol: morphoState.loanSymbol,
    collateralUsdPrice: usdPrice,
    loanUsdPrice: usdPrice,
    supplyApy: supplyAPY,
    borrowApy: borrowAPY,
    loanToSharesRatio: loanToSharesRatio,
    supplyToSharesRatio: supplyToSharesRatio,
    borrowRate: borrowRate,
  });
  await ctx.store.upsert(newMorphoState);
}

export async function logAllMarketRates(ctx: EthContext, eventName: string) {
  const states = await ctx.store.list(MorphoState);
  states.map(async (state) => {
    await logMarketRates(ctx, eventName, state.id as string, state.borrowRate);
  });
}
