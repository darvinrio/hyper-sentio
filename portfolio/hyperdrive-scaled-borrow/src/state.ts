import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { ERC20State } from "./types.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { SingleAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { getEulerLensContractOnContext } from "./types/eth/eulerlens.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { BorrowState, PositionType } from "./schema/schema.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string,
  prevScaledBalance: BigDecimal = BigDecimal(0),
  newScaledBalance: BigDecimal = BigDecimal(0),
): Promise<ERC20State> {
  const currentTimestamp = ctx.timestamp.getTime();

  // Borrow update
  let prevBorrow = await ctx.store.get(BorrowState, "latest");
  if (!prevBorrow) {
    prevBorrow = new BorrowState({
      id: "latest",
      updatedAt: BigInt(ctx.timestamp.getTime()),
      scaledBorrow: BigDecimal(0),
    });
  }
  const pointEarningBorrows = prevBorrow.scaledBorrow
    .plus(newScaledBalance)
    .minus(prevScaledBalance);
  ctx.eventLogger.emit("borrow_debug", {
    triggerEvent,
    sub_protocol_id: PositionType.Borrow,
    pointEarningBorrows: pointEarningBorrows,
    prevEarningBorrows: prevBorrow.scaledBorrow,
    prevScaledBalance: prevScaledBalance,
    newScaledBalance: newScaledBalance,
  });
  const newBorrow = new BorrowState({
    id: "latest",
    updatedAt: BigInt(ctx.timestamp.getTime()),
    scaledBorrow: pointEarningBorrows,
  });
  await ctx.store.upsert(newBorrow);

  let lens = config.vaultLens;
  const eulerLens = getEulerLensContractOnContext(ctx, lens);
  const vaultInfo = await eulerLens.getVaultInfoFull(config.debtVaultAddress);
  const vaultBorrows = vaultInfo.totalBorrowed.scaleDown(
    config.debtUnderlying.decimals,
  );
  const vaultSupply = vaultInfo.totalShares.scaleDown(
    config.debtUnderlying.decimals,
  );
  const vaultCash = vaultInfo.totalCash.scaleDown(
    config.debtUnderlying.decimals,
  );
  const pointEarningSupply = pointEarningBorrows.plus(vaultCash);
  const supplyRatio = pointEarningSupply.div(vaultSupply);

  let supplyAPR = BigDecimal(0);
  let borrowAPR = BigDecimal(0);
  if (
    vaultInfo.irmInfo &&
    !isNullAddress(vaultInfo.irmInfo.interestRateModel)
  ) {
    supplyAPR = vaultInfo.irmInfo.interestRateInfo[0].supplyAPY.scaleDown(25);
    borrowAPR = vaultInfo.irmInfo.interestRateInfo[0].borrowAPY.scaleDown(25);
  }
  const underlyingApr = await getAPR(ctx, config.debtUnderlying);
  const underlyingPrice = await getUsdExchangeRate(ctx, config.debtUnderlying);

  const borrowBreakdown: BalanceOutput[] = [
    {
      token: config.debtUnderlying.address,
      symbol: config.debtUnderlying.symbol ?? "",
      native: pointEarningBorrows,
      usd: pointEarningBorrows.times(underlyingPrice),
    },
  ];
  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.debtUnderlying.address,
      symbol: config.debtUnderlying.symbol ?? "",
      native: pointEarningSupply,
      usd: pointEarningSupply.times(underlyingPrice),
    },
  ];

  const borrowAprs: SingleAprOutput[] = [
    {
      apr: bigD2Num(borrowAPR.negated()),
      aprMetadata: AprMetaDataId.euler_borrow,
      aprType: "SINGLE" as const,
    },
    {
      apr: bigD2Num(underlyingApr.negated()),
      aprMetadata: config.debtUnderlying.symbol ?? "",
      aprType: "SINGLE" as const,
    },
  ].filter((item) => item.apr !== 0);
  const totalBorrowApr = sumAprOutputArray(borrowAprs);

  const supplyAprs: SingleAprOutput[] = [
    {
      apr: bigD2Num(supplyAPR),
      aprMetadata: AprMetaDataId.euler_borrow,
      aprType: "SINGLE" as const,
    },
    {
      apr: bigD2Num(underlyingApr),
      aprMetadata: config.debtUnderlying.symbol ?? "",
      aprType: "SINGLE" as const,
    },
  ].filter((item) => item.apr !== 0);
  const totalSupplyApr = sumAprOutputArray(supplyAprs);

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Borrow,
    supply: pointEarningBorrows,
    supplyBreakdown: JSON.stringify(borrowBreakdown),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprTotal: JSON.stringify(totalBorrowApr),
    aprBreakdown: JSON.stringify(borrowAprs),
    // earnAPI
    supplyUsd: pointEarningBorrows.times(underlyingPrice),
    // debug
    totalSupply: vaultBorrows,
    totalSupplyUsd: vaultBorrows.times(underlyingPrice),
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Supply,
    supply: pointEarningSupply,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: supplyRatio,
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprTotal: JSON.stringify(totalSupplyApr),
    aprBreakdown: JSON.stringify(supplyAprs),
    // earnAPI
    supplyUsd: pointEarningSupply.times(underlyingPrice),
    // debug
    totalSupply: vaultSupply,
    totalSupplyUsd: vaultSupply.times(underlyingPrice),
  });

  const protocolState = {
    supply: vaultSupply,
    exchangeRate: supplyRatio,
    usdPrice: BigDecimal(underlyingPrice),
    // ethPrice: ethPrice,
  };

  return protocolState;
}
