import { EthContext } from "@sentio/sdk/eth";
import { getFraxLendPairContractOnContext } from "./types/eth/fraxlendpair.js";
import { FraxLendPairState } from "./schema/schema.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { SingleAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";

const RATE_PRECISION = 18;
const FEE_PRECISION = 5;

export async function logOneAddress(
  ctx: EthContext,
  pair: string,
  account: string,
  eventName: string,
  pairState?: FraxLendPairState,
) {
  const fraxlendPairContract = getFraxLendPairContractOnContext(ctx, pair);
  if (!pairState) {
    pairState = await ctx.store.get(FraxLendPairState, pair);
    if (!pairState) {
      ctx.eventLogger.emit("missing_market_info", {
        pair: pair,
        severity: LogLevel.ERROR,
      });
      return;
    }
  }
  const [userSnapshot] = await Promise.all([
    fraxlendPairContract.getUserSnapshot(account),
  ]);

  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const supplyBalance = userSnapshot._userAssetShares
    .scaleDown(pairState.loanDecimals)
    .times(pairState.supplyToSharesRatio);
  const borrowBalance = userSnapshot._userBorrowShares
    .scaleDown(pairState.loanDecimals)
    .times(pairState.loanToSharesRatio);
  const collateralBalance = userSnapshot._userCollateralBalance.scaleDown(
    pairState.collateralDecimals,
  );

  const supplyUsd = supplyBalance.times(pairState.loanUsdPrice);
  const borrowUsd = borrowBalance.times(pairState.loanUsdPrice);
  const collateralUsd = collateralBalance.times(pairState.collateralUsdPrice);

  const supplyApr = pairState.supplyApy;
  const borrowApr = pairState.borrowApy;
  const collateralApr = pairState.collateralUnderlyingApr;
  const underlyingApr = pairState.loanUnderlyingApr;

  const supplyRate = pairState.supplyToSharesRatio;
  const borrowRate = pairState.loanToSharesRatio;
  const collateralRate = BigDecimal(1); // No rate change for collateral

  // Define position types for the loop
  const positionTypes = [
    {
      type: "supply",
      balance: supplyBalance,
      balanceUsd: supplyUsd,
      apr: supplyApr.plus(underlyingApr),
      rate: supplyRate,
      protocolId: `${pairState.protocolId}_supply`,
      vaultName: `${pairState.vaultName} Supply`,
    },
    {
      type: "borrow",
      balance: borrowBalance.negated(),
      balanceUsd: borrowUsd.negated(),
      apr: borrowApr.plus(underlyingApr).negated(),
      rate: borrowRate,
      protocolId: `${pairState.protocolId}_borrow`,
      vaultName: `${pairState.vaultName} Borrow`,
    },
    {
      type: "collateral",
      balance: collateralBalance,
      balanceUsd: collateralUsd,
      apr: collateralApr,
      rate: collateralRate,
      protocolId: `${pairState.protocolId}_collateral`,
      vaultName: `${pairState.vaultName} ${pairState.collateralSymbol} Collateral`,
    },
  ];

  // Loop through each position type and log
  for (const position of positionTypes) {
    // Only log positions with non-zero balances (positive for supply/collateral, negative for borrow)
    if (position.balance.eq(0) && eventName === "TimeInterval") {
      continue;
    }
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: position.protocolId,
      vaultType: "FraxLend",
      vaultName: position.vaultName,
      vaultAddress: pair,
      eventName: eventName,
      account: account,
      balance: position.balance,
      balanceUsd: position.balanceUsd,
      lastUpdatedAt: Number(now),
      lastApr: position.apr,
      lastRate: position.rate,
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
      positionType: position.type, // Additional field to identify position type
    });
  }
}

export async function logOnePair(
  ctx: EthContext,
  pair: string,
  eventName: string,
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const fraxlendPairContract = getFraxLendPairContractOnContext(ctx, pair);
  const pairState = await ctx.store.get(FraxLendPairState, pair);
  if (!pairState) {
    return;
  }

  const [exchangeRateInfo, pairAccounting, currentRateInfo] = await Promise.all(
    [
      fraxlendPairContract.exchangeRateInfo(),
      fraxlendPairContract.getPairAccounting(),
      fraxlendPairContract.currentRateInfo(),
    ],
  );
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
    pairState.collateralDecimals,
  );
  const totalSupplyAmount = _totalAssetAmount.scaleDown(pairState.loanDecimals);
  const totalBorrowAmount = _totalBorrowAmount.scaleDown(
    pairState.loanDecimals,
  );
  const totalBorrowShares = _totalBorrowShares.scaleDown(
    pairState.loanDecimals,
  );
  const totalAssetShares = _totalAssetShares.scaleDown(pairState.loanDecimals);

  const supplyToSharesRatio = totalSupplyAmount.div(totalAssetShares);
  const loanToSharesRatio = totalBorrowAmount.div(totalBorrowShares);

  const loanUsdPrice = await getUsdExchangeRate(ctx, pairState.loanAsset);
  const collateralUsdPrice = await getUsdExchangeRate(
    ctx,
    pairState.collateralAsset,
  ).catch(() =>
    exchangeRateInfo.lowExchangeRate.scaleDown(pairState.collateralDecimals),
  );

  const underlyingApr = await getAPR(
    ctx,
    pairState.loanAsset,
    Number(pairState.loanDecimals),
  );
  const collateralApr = await getAPR(
    ctx,
    pairState.collateralAsset,
    Number(pairState.collateralDecimals),
  ).catch(() => BigDecimal(0));

  const borrowApr = ratePerSec
    .scaleDown(RATE_PRECISION)
    .times(31536000)
    .times(100);
  const feeToProtocolRateScaled = feeToProtocolRate.scaleDown(FEE_PRECISION);
  const supplyToBorrowRatio = totalSupplyAmount.div(totalBorrowAmount);
  const supplyApr = borrowApr
    .times(BigDecimal(1).minus(feeToProtocolRateScaled))
    .div(supplyToBorrowRatio);

  const supplyAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE" as const,
      aprMetadata: AprMetaDataId.hypurr_lend,
      apr: bigD2Num(supplyApr),
    },
    {
      aprType: "SINGLE" as const,
      aprMetadata: pairState.loanSymbol ?? "",
      apr: bigD2Num(underlyingApr),
    },
  ].filter((item) => item.apr !== 0);
  const borrowAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE" as const,
      aprMetadata: AprMetaDataId.hypurr_borrow,
      apr: bigD2Num(borrowApr.negated()),
    },
    {
      aprType: "SINGLE" as const,
      aprMetadata: pairState.loanSymbol ?? "",
      apr: bigD2Num(underlyingApr.negated()),
    },
  ].filter((item) => item.apr !== 0);
  const collateralAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE" as const,
      aprMetadata: AprMetaDataId.collateral,
      apr: bigD2Num(collateralApr),
    },
  ].filter((item) => item.apr !== 0);

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: pairState.protocolId,
    vaultType: "FraxLend",
    vaultName: pairState.vaultName,
    vaultAddress: pair,
    oracleAddress: pair,
    eventName: eventName,
    lastUpdatedAt: Number(now),
    lastApr: supplyApr,
    lastRate: supplyToSharesRatio,
    supply: totalSupplyAmount,
    usdSupply: totalSupplyAmount.times(loanUsdPrice),
    aprBreakdown: JSON.stringify(supplyAprs),
    aprTotal: JSON.stringify(sumAprOutputArray(supplyAprs)),

    // Additional fields for Fraxlend UI
    debt: totalBorrowAmount,
    borrowSharePrice: loanToSharesRatio,
    supplySharePrice: supplyToSharesRatio,
    underlyingSharePrice: BigDecimal(1),
    borrowAprBreakdown: JSON.stringify(borrowAprs),
    borrowAprTotal: JSON.stringify(sumAprOutputArray(borrowAprs)),
    collateralAprBreakdown: JSON.stringify(collateralAprs),
    collateralAprTotal: JSON.stringify(sumAprOutputArray(collateralAprs)),
  });

  const newPairState = new FraxLendPairState({
    id: pair,
    updatedAt: now,
    vaultName: pairState.vaultName,
    protocolId: pairState.protocolId,
    collateralAsset: pairState.collateralAsset,
    collateralDecimals: pairState.collateralDecimals,
    collateralSymbol: pairState.collateralSymbol,
    // collateralOracle: pairState.collateralOracle,
    loanAsset: pairState.loanAsset,
    loanDecimals: pairState.loanDecimals,
    loanSymbol: pairState.loanSymbol,
    collateralUsdPrice: collateralUsdPrice,
    loanUsdPrice: loanUsdPrice,
    collateralUnderlyingApr: collateralApr,
    loanUnderlyingApr: underlyingApr,
    supplyApy: supplyApr,
    borrowApy: borrowApr,
    loanToSharesRatio: loanToSharesRatio,
    supplyToSharesRatio: supplyToSharesRatio,
  });
  await ctx.store.upsert(newPairState);
}

export async function logAllMarketRates(ctx: EthContext, eventName: string) {
  const states = await ctx.store.list(FraxLendPairState);
  await Promise.all(
    states.map(async (state) => {
      await logOnePair(ctx, state.id as string, eventName);
    }),
  );
}

export async function logAllAddressMarkets(
  ctx: EthContext,
  eventName: string,
  addresses: string[],
) {
  const states = await ctx.store.list(FraxLendPairState);

  // Loop through all market states
  for (const state of states) {
    const pair = state.id as string;

    // Loop through all provided addresses
    for (const address of addresses) {
      try {
        await logOneAddress(ctx, pair, address, eventName, state);
      } catch (error) {
        ctx.eventLogger.emit("fraxlend_position_error", {
          pair: pair,
          address: address,
          error: error instanceof Error ? error.message : String(error),
          severity: LogLevel.WARNING,
        });
      }
    }
  }
}
