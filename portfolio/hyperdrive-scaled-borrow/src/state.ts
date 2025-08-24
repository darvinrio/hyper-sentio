import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { SingleAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { Account, PositionType } from "./schema/schema.js";
import { getIMarketLensContractOnContext } from "./types/eth/imarketlens.js";
import { ERC20State } from "./types.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  accounts: Account[],
  triggerEvent: string,
): Promise<ERC20State> {
  const currentTimestamp = ctx.timestamp.getTime();

  const marketLens = getIMarketLensContractOnContext(ctx, config.marketLens);
  const marketInfo = await marketLens.getMarketQuery(config.marketId);
  const totalBorrow = marketInfo.totalLiabilities.scaleDown(
    config.debtUnderlying.decimals,
  );
  const totalSupply = marketInfo.totalAssets.scaleDown(
    config.debtUnderlying.decimals,
  );
  const totalCash = totalSupply.minus(totalBorrow);

  const supplyAPR = marketInfo.supplyRate.scaleDown(18).times(100);
  const borrowAPR = marketInfo.borrowRate.scaleDown(18).times(100);

  const pointEarningBorrows = accounts.reduce(
    (sum, account) =>
      sum.plus(account.borrowBalance.times(account.borrowScalingFactor)),
    BigDecimal(0),
  );
  const pointEarningSupply = pointEarningBorrows.plus(totalCash);
  const supplyRatio = totalSupply.eq(0)
    ? BigDecimal(0)
    : pointEarningSupply.div(totalSupply);

  const underlyingApr = await getAPR(ctx, config.debtUnderlying);
  const underlyingPrice = await getUsdExchangeRate(ctx, config.debtUnderlying);

  ctx.eventLogger.emit("debug_state", {
    triggerEvent,
    totalBorrow: totalBorrow,
    totalSupply: totalSupply,
    totalCash: totalCash,
    pointEarningBorrows: pointEarningBorrows,
    pointEarningSupply: pointEarningSupply,
    supplyRatio: supplyRatio,
    borrowAPR: borrowAPR,
    supplyAPR: supplyAPR,
    underlyingApr: underlyingApr,
    underlyingPrice: underlyingPrice,
  });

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
    totalSupply: pointEarningBorrows,
    totalSupplyUsd: pointEarningBorrows.times(underlyingPrice),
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
    totalSupply: pointEarningSupply,
    totalSupplyUsd: pointEarningSupply.times(underlyingPrice),
  });

  const protocolState = {
    supply: pointEarningSupply,
    exchangeRate: supplyRatio,
    usdPrice: BigDecimal(underlyingPrice),
    // ethPrice: ethPrice,
  };

  return protocolState;
}
