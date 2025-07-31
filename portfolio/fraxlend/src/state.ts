import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getFraxLendPairContractOnContext } from "./types/eth/fraxlendpair.js";
import { FraxlendState } from "./types.js";
import { PositionType } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import {
  BalanceOutput,
  TokenConfig,
} from "@swell-network/swentio-utils/dist/shared/types.js";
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

function formatBalance(
  tokenCfg: TokenConfig,
  amount: BigDecimal,
  price?: BigDecimal,
): BalanceOutput {
  return {
    token: tokenCfg.token.address,
    symbol: tokenCfg.token.symbol ?? "",
    native: amount,
    usd: price ? amount.times(price) : BigDecimal(-1),
  };
}

function aprEntry(apr: BigDecimal, aprMetadata: AprMetaDataId): AprOutput {
  return {
    apr: apr.decimalPlaces(4).toNumber(),
    aprType: "SINGLE",
    aprMetadata,
  };
}

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent = "Transfer",
): Promise<FraxlendState> {
  const config = configs[deploymentID];
  const pool = getFraxLendPairContractOnContext(ctx, config.poolAddress);

  const [pairAccounting, currentRateInfo] = await Promise.all([
    pool.getPairAccounting(),
    pool.currentRateInfo(),
  ]);
  const {
    _totalAssetAmount,
    _totalAssetShares,
    _totalBorrowAmount,
    _totalBorrowShares,
    _totalCollateral,
  } = pairAccounting;
  const { lastTimestamp, feeToProtocolRate, ratePerSec } = currentRateInfo;

  // Scale down for human readability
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

  const [collateralAPR, borrowableAPR] = await Promise.all(
    [config.collateral, config.borrowable].map((token) => getAPR(ctx, token)),
  );

  const [borrowablePrice, collateralPrice] = await Promise.all([
    getUsdExchangeRate(ctx, config.borrowable),
    getUsdExchangeRate(ctx, config.collateral),
  ]);
  const supplyPrice = borrowablePrice;

  // APR breakdowns
  const collateralAprBreakdown: AprOutput[] = [
    aprEntry(
      collateralAPR,
      getMetadataId(ctx, config.collateral.token.address),
    ),
  ];
  const supplyAprBreakdown: AprOutput[] = [
    aprEntry(supplyApr, AprMetaDataId.hypurr_lend),
    aprEntry(borrowableAPR, getMetadataId(ctx, config.supply.token.address)),
  ];
  const borrowAprBreakdown: AprOutput[] = [
    aprEntry(borrowApr.negated(), AprMetaDataId.hypurr_borrow),
    aprEntry(
      borrowableAPR.negated(),
      getMetadataId(ctx, config.borrowable.token.address),
    ),
  ];

  // APR sums
  const collateralTotalApr = sumAprOutputArray(collateralAprBreakdown);
  const supplyTotalApr = sumAprOutputArray(supplyAprBreakdown);
  const borrowTotalApr = sumAprOutputArray(borrowAprBreakdown);

  // Balances
  const collateralBreakdown = [
    formatBalance(config.collateral, totalCollateral, collateralPrice),
  ];
  const supplyBreakdown = [
    formatBalance(config.supply, totalSupplyAmount, supplyPrice),
  ];
  const borrowBreakdown = [
    formatBalance(config.borrowable, totalBorrowAmount, borrowablePrice),
  ];

  // Protocol State Logging
  const protocols = [
    {
      sub_protocol_id: PositionType.Collateral,
      supply: totalCollateral,
      supplyBreakdown: collateralBreakdown,
      exchangeRate: BigDecimal(1),
      aprTotal: collateralTotalApr,
      aprBreakdown: collateralAprBreakdown,
      supplyUsd: totalCollateral.times(collateralPrice),
    },
    {
      sub_protocol_id: PositionType.Supply,
      supply: totalAssetShares,
      supplyBreakdown: supplyBreakdown,
      exchangeRate: BigDecimal(supplyExchangeRate),
      aprTotal: supplyTotalApr,
      aprBreakdown: supplyAprBreakdown,
      supplyUsd: totalSupplyAmount.times(supplyPrice),
    },
    {
      sub_protocol_id: PositionType.Borrow,
      supply: totalBorrowShares,
      supplyBreakdown: borrowBreakdown,
      exchangeRate: BigDecimal(borrowExchangeRate),
      aprTotal: borrowTotalApr,
      aprBreakdown: borrowAprBreakdown,
      supplyUsd: totalBorrowAmount.times(borrowablePrice),
    },
  ];

  protocols.forEach((p) =>
    ctx.eventLogger.emit("protocol_state", {
      triggerEvent,
      ...p,
      supplyBreakdown: JSON.stringify(p.supplyBreakdown),
      aprTotal: JSON.stringify(p.aprTotal),
      aprBreakdown: JSON.stringify(p.aprBreakdown),
      rateLastUpdatedAt: BigInt(lastTimestamp),
    }),
  );

  // Return summary
  return {
    totalCollateral,
    totalSupplyAmount,
    totalBorrowAmount,
    supplyExchangeRate,
    borrowExchangeRate,
  };
}
