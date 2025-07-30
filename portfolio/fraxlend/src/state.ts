import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getFraxLendPairContractOnContext } from "./types/eth/fraxlendpair.js";
import { FraxlendState } from "./types.js";
import { PositionType } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import {
  AprOutput,
  TotalAprOutput,
} from "@swell-network/swentio-utils/dist/apr/types.js";
import {
  AprMetaDataId,
  getMetadataId,
} from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<FraxlendState> {
  const config = configs[deploymentID];
  const pool = getFraxLendPairContractOnContext(ctx, config.poolAddress);

  const pairAccounting = await pool.getPairAccounting();
  const currentRateInfo = await pool.currentRateInfo();

  const {
    _totalAssetAmount,
    _totalAssetShares,
    _totalBorrowAmount,
    _totalBorrowShares,
    _totalCollateral,
  } = pairAccounting;
  const {
    lastBlock,
    feeToProtocolRate,
    lastTimestamp,
    ratePerSec,
    fullUtilizationRate,
  } = currentRateInfo;

  const totalCollateral = _totalCollateral.scaleDown(
    config.collateral.token.decimals,
  );
  const totalSupplyAmount = _totalAssetAmount.scaleDown(
    config.supply.token.decimals,
  );
  const totalBorrowAmount = _totalBorrowAmount.scaleDown(
    config.borrowable.token.decimals,
  );
  const totalBorrowShares = _totalBorrowShares.scaleDown(
    config.borrowable.token.decimals,
  );
  const totalAssetShares = _totalAssetShares.scaleDown(
    config.supply.token.decimals,
  );
  const supplyExchangeRate = totalSupplyAmount.div(totalAssetShares);
  const borrowExchangeRate = totalBorrowAmount.div(totalBorrowShares);

  const ratePrecision = 18;
  const feePrecision = 5;
  // const borrowApr = ratePerSec
  //   .scaleDown(ratePrecision)
  //   .plus(1)
  //   .pow(31536000)
  //   .minus(1);
  const borrowApr = ratePerSec
    .scaleDown(ratePrecision)
    .times(31536000)
    .times(100);
  const feeToProtocolRateScaled = feeToProtocolRate.scaleDown(feePrecision);
  const supplyToBorrowRatio = totalSupplyAmount.div(totalBorrowAmount);
  const supplyApr = borrowApr
    .times(BigDecimal(1).minus(feeToProtocolRateScaled))
    .div(supplyToBorrowRatio);
  const tokenAprs = await Promise.all(
    [config.collateral, config.borrowable].map((token) => getAPR(ctx, token)),
  );

  const collateralAprBreakdown: AprOutput[] = [
    {
      apr: tokenAprs[0].decimalPlaces(4).toNumber(),
      aprType: "SINGLE",
      aprMetadata: getMetadataId(ctx, config.collateral.token.address),
    },
  ];
  const supplyAprBreakdown: AprOutput[] = [
    {
      apr: supplyApr.decimalPlaces(4).toNumber(),
      aprType: "SINGLE",
      aprMetadata: AprMetaDataId.hypurr_lend,
    },
    {
      apr: tokenAprs[1].decimalPlaces(4).toNumber(),
      aprType: "SINGLE",
      aprMetadata: getMetadataId(ctx, config.supply.token.address),
    },
  ];
  const borrowAprBreakdown: AprOutput[] = [
    {
      apr: borrowApr.negated().decimalPlaces(4).toNumber(),
      aprType: "SINGLE",
      aprMetadata: AprMetaDataId.hypurr_borrow,
    },
    {
      apr: tokenAprs[1].negated().decimalPlaces(4).toNumber(),
      aprType: "SINGLE",
      aprMetadata: getMetadataId(ctx, config.borrowable.token.address),
    },
  ];

  const collateralTotalApr: TotalAprOutput[] = sumAprOutputArray(
    collateralAprBreakdown,
  );
  const supplyTotalApr: TotalAprOutput[] =
    sumAprOutputArray(supplyAprBreakdown);
  const borrowTotalApr: TotalAprOutput[] =
    sumAprOutputArray(borrowAprBreakdown);

  const [borrowablePrice, collateralPrice] = await Promise.all([
    getUsdExchangeRate(ctx, config.borrowable),
    getUsdExchangeRate(ctx, config.collateral),
  ])
  const supplyPrice = borrowablePrice

  const borrowBreakdown: BalanceOutput[] = [
    {
      token: config.borrowable.token.address,
      symbol: config.borrowable.token.symbol ?? "",
      native: totalBorrowAmount,
      usd: totalBorrowAmount.times(borrowablePrice),
    },
  ];
  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.supply.token.address,
      symbol: config.supply.token.symbol ?? "",
      native: totalSupplyAmount,
      usd: totalSupplyAmount.times(supplyPrice),
    },
  ];
  const collateralBreakdown: BalanceOutput[] = [
    {
      token: config.collateral.token.address,
      symbol: config.collateral.token.symbol ?? "",
      native: totalCollateral,
      usd: totalCollateral.times(collateralPrice),
    },
  ];

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Collateral,
    supply: totalCollateral,
    supplyBreakdown: JSON.stringify(collateralBreakdown),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(lastTimestamp),
    apr: JSON.stringify(collateralTotalApr),
    aprBreakdown: JSON.stringify(collateralAprBreakdown),
    // earnAPI
    supplyUsd: totalCollateral.times(collateralPrice),
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Supply,
    supply: totalAssetShares,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: BigDecimal(supplyExchangeRate),
    rateLastUpdatedAt: BigInt(lastTimestamp),
    apr: JSON.stringify(supplyTotalApr),
    aprBreakdown: JSON.stringify(supplyAprBreakdown),
    // earnAPI
    supplyUsd: totalSupplyAmount.times(supplyPrice),
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Borrow,
    supply: totalBorrowShares,
    supplyBreakdown: JSON.stringify(borrowBreakdown),
    exchangeRate: BigDecimal(borrowExchangeRate),
    rateLastUpdatedAt: BigInt(lastTimestamp),
    apr: JSON.stringify(borrowTotalApr),
    aprBreakdown: JSON.stringify(borrowAprBreakdown),
    // earnAPI
    supplyUsd: totalBorrowAmount.times(borrowablePrice),
  });

  return {
    totalCollateral,
    totalSupplyAmount,
    totalBorrowAmount,
    supplyExchangeRate,
    borrowExchangeRate,
  };
}
