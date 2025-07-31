import { EthContext } from "@sentio/sdk/eth";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import {
  getTimeswapV2LiquidityTokenContractOnContext,
  TimeswapV2LiquidityTokenPositionStruct,
} from "./types/eth/timeswapv2liquiditytoken.js";
import {
  getTimeswapV2TokenContractOnContext,
  TimeswapV2TokenPositionStruct,
} from "./types/eth/timeswapv2token.js";
import { PositionType, TimeswapPositionState } from "./schema/schema.js";
import { getTimeswapV2OptionContractOnContext } from "./types/eth/timeswapv2option.js";
import { getTimeswapV2PoolContractOnContext } from "./types/eth/timeswapv2pool.js";
import { BigDecimal } from "@sentio/sdk";
import { sqrtInterestRateToAPR } from "./helpers.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import {
  SingleAprOutput,
  TotalAprOutput,
} from "@swell-network/swentio-utils/dist/apr/types.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";

const config = configs[deploymentID];

export async function getUserState(
  ctx: EthContext,
  address: string,
  triggerEvent: string = "Transfer",
): Promise<TimeswapPositionState> {
  const v2Token = getTimeswapV2TokenContractOnContext(
    ctx,
    config.v2TimeswapTokenAddress,
  );
  const v2LpToken = getTimeswapV2TokenContractOnContext(
    ctx,
    config.v2TimeswapLPTokenAddress,
  );
  const v2LiquidityToken = getTimeswapV2LiquidityTokenContractOnContext(
    ctx,
    config.v2TimeswapLiquidityTokenAddress,
  );

  const createTimeswapV2TokenPosition = (
    position: number,
  ): TimeswapV2TokenPositionStruct => ({
    token0: config.token0.token.address,
    token1: config.token1.token.address,
    strike: config.strike.rate,
    maturity: config.maturity,
    position: position,
  });
  const timeswapV2LiquidityTokenPosition: TimeswapV2LiquidityTokenPositionStruct =
    {
      token0: config.token0.token.address,
      token1: config.token1.token.address,
      strike: config.strike.rate,
      maturity: config.maturity,
    };

  const [long0, long1, short, lpShort] = await Promise.all([
    v2Token.positionOf(address, createTimeswapV2TokenPosition(0)),
    v2Token.positionOf(address, createTimeswapV2TokenPosition(1)),
    v2Token.positionOf(address, createTimeswapV2TokenPosition(2)),
    // liquidity // v2LiquidityToken.positionOf(address, timeswapV2LiquidityTokenPosition),
    v2LpToken.positionOf(address, createTimeswapV2TokenPosition(2)),
  ]);

  const timeswapUserPosition = new TimeswapPositionState({
    id: address,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    collateralBalance: long0.scaleDown(config.token0.token.decimals),
    supplyBalance: short.scaleDown(config.token1.token.decimals),
    liquidityBalance: lpShort.scaleDown(config.token0.token.decimals),
  });

  return timeswapUserPosition;
}

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
) {
  const currentTimestamp = ctx.timestamp.getTime();
  const v2Option = getTimeswapV2OptionContractOnContext(
    ctx,
    config.optionPairAddress,
  );
  const v2Pool = getTimeswapV2PoolContractOnContext(
    ctx,
    config.poolPairAddress,
  );

  const [collateral, some, supply, sqrtInterestRate, lpLiq] = await Promise.all(
    [
      v2Option.totalPosition(config.strike.rate, config.maturity, 0),
      v2Option.totalPosition(config.strike.rate, config.maturity, 1),
      v2Option.totalPosition(config.strike.rate, config.maturity, 2),
      v2Pool.sqrtInterestRate(config.strike.rate, config.maturity),
      v2Option.positionOf(
        config.strike.rate,
        config.maturity,
        config.v2TimeswapLPTokenAddress,
        2,
      ),
    ],
  );
  const [token0Price, token1Price] = await Promise.all([
    getUsdExchangeRate(ctx, config.token0),
    getUsdExchangeRate(ctx, config.token1),
  ]);
  const [token0Apr, token1Apr] = await Promise.all([
    getAPR(ctx, config.token0),
    getAPR(ctx, config.token1),
  ]);

  const apr = sqrtInterestRateToAPR(sqrtInterestRate);
  const totalCollateral = collateral.scaleDown(config.token0.token.decimals);
  const totalSupply = supply.scaleDown(config.token1.token.decimals);
  const liqudityTvl = lpLiq.scaleDown(config.token1.token.decimals);
  const totalBorrow = totalCollateral.times(
    config.strike.zeroToOne.scaleDown(config.token1.token.decimals),
  );
  const totalCollateralUsd = totalCollateral.times(token0Price);
  const totalSupplyUsd = totalSupply.times(token1Price);
  const liqudityTvlUsd = liqudityTvl.times(token1Price);
  const totalBorrowUsd = totalBorrow.times(token1Price);

  const supplyAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE",
      aprMetadata: AprMetaDataId.timeswap_supply,
      apr: apr,
    },
    {
      aprType: "SINGLE",
      aprMetadata: config.token1.token.symbol ?? "",
      apr: bigD2Num(token1Apr),
    },
  ];
  const borrowAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE",
      aprMetadata: AprMetaDataId.timeswap_borrow,
      apr: -apr,
    },
    {
      aprType: "SINGLE",
      aprMetadata: config.token1.token.symbol ?? "",
      apr: bigD2Num(token1Apr.negated()),
    },
  ];
  const collateralAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE",
      aprMetadata: config.token0.token.symbol ?? "",
      apr: bigD2Num(token0Apr.negated()),
    },
    {
      aprType: "SINGLE",
      aprMetadata: config.token1.token.symbol ?? "",
      apr: bigD2Num(token1Apr.negated()),
    },
  ];

  const borrowBreakdown: BalanceOutput[] = [
    {
      token: config.token1.token.address,
      symbol: config.token1.token.symbol ?? "",
      native: totalBorrow,
      usd: totalBorrowUsd,
    },
  ];
  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.token1.token.address,
      symbol: config.token1.token.symbol ?? "",
      native: totalSupply,
      usd: totalSupplyUsd,
    },
  ];
  const collateralBreakdown: BalanceOutput[] = [
    {
      token: config.token0.token.address,
      symbol: config.token0.token.symbol ?? "",
      native: totalCollateral,
      usd: totalCollateralUsd,
    },
  ];
  const liquidityBreakdown: BalanceOutput[] = [
    {
      token: config.token1.token.address,
      symbol: config.token1.token.symbol ?? "",
      native: liqudityTvl,
      usd: liqudityTvlUsd,
    },
  ];

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Collateral,
    supply: totalCollateral,
    supplyBreakdown: JSON.stringify(collateralBreakdown),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    apr: JSON.stringify(collateralAprs),
    aprTotal: JSON.stringify(sumAprOutputArray(collateralAprs)),
    // earnAPI
    supplyUsd: totalCollateralUsd,
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Borrow,
    supply: totalBorrow,
    supplyBreakdown: JSON.stringify(borrowBreakdown),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprBreakdown: JSON.stringify(borrowAprs),
    aprTotal: JSON.stringify(sumAprOutputArray(borrowAprs)),
    // earnAPI
    supplyUsd: totalBorrowUsd,
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Supply,
    supply: totalSupply,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprBreakdown: JSON.stringify(supplyAprs),
    aprTotal: JSON.stringify(sumAprOutputArray(supplyAprs)),
    // earnAPI
    supplyUsd: totalSupplyUsd,
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Liquidity,
    supply: liqudityTvl,
    supplyBreakdown: JSON.stringify(liquidityBreakdown),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    apr: JSON.stringify([]),
    // earnAPI
    supplyUsd: liqudityTvlUsd,
  });
}
