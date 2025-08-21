import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { PoolState } from "./types.js";
import { PositionType } from "./schema/schema.js";
import { getPendleMarketV3ContractOnContext } from "./types/eth/pendlemarketv3.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import {
  AprOutput,
  TotalAprOutput,
} from "@swell-network/swentio-utils/dist/apr/types.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import {
  getPendleApr,
  getPTRate,
} from "@swell-network/swentio-utils/dist/pendle/utils.js";

const config = configs[deploymentID].config;

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<PoolState> {
  const underlyingUsdPrice = await getUsdExchangeRate(ctx, config.UNDERLYING);
  const pendleMarket = getPendleMarketV3ContractOnContext(ctx, config.LP);
  const promises = [
    pendleMarket.totalSupply(),
    // PENDLE
    // getYTPrice(ctx, config.YT),
    getERC20ContractOnContext(ctx, config.SY).balanceOf(config.LP),
    getERC20ContractOnContext(ctx, config.PT).balanceOf(config.LP),
    pendleMarket.totalActiveSupply(),
    // PENPIE
    config.penpie
      ? pendleMarket.balanceOf(config.penpie.proxy)
      : Promise.resolve(0n),
    config.penpie
      ? pendleMarket.activeBalance(config.penpie.proxy)
      : Promise.resolve(0n),
    config.penpie
      ? ctx.blockNumber < config.penpie.startBlock
        ? Promise.resolve(0n)
        : getERC20ContractOnContext(
            ctx,
            config.penpie.receiptToken,
          ).totalSupply()
      : Promise.resolve(0n),
    // EQB
    config.equilibria
      ? pendleMarket.balanceOf(config.equilibria.proxy)
      : Promise.resolve(0n),
    config.equilibria
      ? pendleMarket.activeBalance(config.equilibria.proxy)
      : Promise.resolve(0n),
    config.equilibria
      ? ctx.blockNumber < config.equilibria.startBlock
        ? Promise.resolve(0n)
        : getERC20ContractOnContext(
            ctx,
            config.equilibria.rewardPool,
          ).totalSupply()
      : Promise.resolve(0n),
  ];

  const promisedValues = await Promise.all(promises);
  const [
    totalSupply,
    // pendle
    // ytRatio,
    // ptPrice,
    syBalance,
    ptBalance,
    totalActiveBalance,
    // penpie
    penpieBalance,
    penpieActiveBalance,
    penpieSupply,
    // eqb
    eqbBalance,
    eqbActiveBalance,
    eqbSupply,
  ] = promisedValues.map((value) => value.scaleDown(config.decimals));
  const ptPrice = await getPTRate(ctx, config.LP);

  const syRatio = syBalance.div(totalSupply);
  const ptRatio = ptBalance.div(totalSupply);
  const syActiveRatio = syBalance.div(totalActiveBalance);
  const penpieRatio = penpieBalance.div(penpieSupply);
  const penpieActiveRatio = penpieActiveBalance.div(penpieSupply);
  const eqbRatio = eqbBalance.div(eqbSupply);
  const eqbActiveRatio = eqbActiveBalance.div(eqbSupply);
  const lpToUnderlying = syBalance
    .plus(ptBalance.times(ptPrice))
    .div(totalSupply);

  const ptUsd = ptBalance.times(ptPrice).times(underlyingUsdPrice);
  const syUsd = syBalance.times(underlyingUsdPrice);
  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.SY,
      symbol: `SY_${config.underlyingSymbol}`,
      native: syBalance,
      usd: syUsd,
    },
    {
      token: config.PT,
      symbol: `PT_${config.underlyingSymbol}`,
      native: ptBalance,
      usd: ptUsd,
    },
  ];

  const usdTvl = ptUsd.plus(syUsd);

  const poolAprs = await getPendleApr(ctx, config, triggerEvent);
  const { id, baseApy, impliedApy, maxApy, underlyingApy } = poolAprs;
  ctx.eventLogger.emit("api_apr_log", {
    id,
    baseApy,
    impliedApy,
    maxApy,
    underlyingApy,
  });
  const syScaledUnderlyingApy = syUsd.div(usdTvl).times(underlyingApy);
  const ptScaledImpliedApy = ptUsd.div(usdTvl).times(impliedApy);
  const baseLpRewardApy = BigDecimal(maxApy).minus(
    syScaledUnderlyingApy.plus(ptScaledImpliedApy),
  );
  const maxLpRewardApy = BigDecimal(maxApy).minus(
    syScaledUnderlyingApy.plus(ptScaledImpliedApy),
  );
  const aprComponents = {
    syScaledUnderlyingApy,
    ptScaledImpliedApy,
    baseLpRewardApy,
    maxLpRewardApy,
  };

  const multiApr: AprOutput[] = [
    {
      aprType: "SINGLE",
      aprMetadata: `pendleSy_${config.underlyingSymbol}`,
      apr: bigD2Num(syScaledUnderlyingApy.times(100)),
    },
    {
      aprType: "SINGLE",
      aprMetadata: `pendlePt_${config.underlyingSymbol}`,
      apr: bigD2Num(ptScaledImpliedApy.times(100)),
    },
    {
      aprType: "RANGE",
      aprMetadata: "pendle",
      apr: [
        bigD2Num(baseLpRewardApy.times(100)),
        bigD2Num(maxLpRewardApy.times(100)),
      ],
    },
  ];

  // single apr
  const apr: TotalAprOutput = sumAprOutputArray(multiApr);

  const exchangeRate = lpToUnderlying;
  const rateLastUpdatedAt = BigInt(parseFloat(id as string)) * 3600n;

  const poolState = {
    supply: totalSupply,
    supplyBreakdown: supplyBreakdown,
  };
  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.LP,
    supply: totalSupply,
    supplyBreakdown: JSON.stringify(poolState.supplyBreakdown),
    exchangeRate,
    rateLastUpdatedAt,
    apr: JSON.stringify(apr),
    aprBreakdown: JSON.stringify(multiApr),
    // earnAPI
    supplyUsd: usdTvl,
  });
  logOthers(
    ctx,
    poolState,
    triggerEvent,
    exchangeRate,
    rateLastUpdatedAt,
    aprComponents,
    [
      {
        type: PositionType.EQB,
        balance: eqbBalance,
      },
      {
        type: PositionType.PNP,
        balance: penpieBalance,
      },
    ],
  );
  return poolState;
}

function logOthers(
  ctx: EthContext,
  poolState: PoolState,
  triggerEvent: string,
  exchangeRate: BigDecimal,
  rateLastUpdatedAt: BigInt,
  aprComponents: {
    syScaledUnderlyingApy: BigDecimal;
    ptScaledImpliedApy: BigDecimal;
    baseLpRewardApy: BigDecimal;
    maxLpRewardApy: BigDecimal;
  },
  balanceMap: { type: PositionType; balance: BigDecimal }[],
) {
  balanceMap.map((subProtocol) => {
    const balance = subProtocol.balance;
    if (balance.eq(0)) {
      return;
    }
    let usdTvl = BigDecimal(0);
    const balanceBreakdown = poolState.supplyBreakdown.map((tokenBalance) => {
      usdTvl = usdTvl.plus(
        tokenBalance.usd.times(balance).div(poolState.supply),
      );
      return {
        token: tokenBalance.token,
        symbol: tokenBalance.symbol,
        native: tokenBalance.native.times(balance).div(poolState.supply),
        usd: tokenBalance.usd.times(balance).div(poolState.supply),
      };
    });
    /*
    Currently Equilibria charges 22.5% on all rewards as Protocol Fees 
    -> https://docs.equilibria.fi/mechanism/fees-and-rewards-distribution/protocol-fees-from-lps
    But frontend only seems to charge this on $PENDLE Rewards. so we use 0.775 scaling 

    Magpie sends 78% of rewards to LPs, rest distributed with different share holders
    -> https://docs.penpiexyz.io/fee-structure/pendle-lp
    So we use 0.78 as scaling
    */
    const scalingFactor = subProtocol.type === PositionType.EQB ? 0.775 : 0.78;
    const {
      syScaledUnderlyingApy,
      ptScaledImpliedApy,
      baseLpRewardApy,
      maxLpRewardApy,
    } = aprComponents;
    const scaledMultiApr: AprOutput[] = [
      {
        aprType: "SINGLE",
        aprMetadata: `pendleSy_${config.underlyingSymbol}`,
        apr: syScaledUnderlyingApy.times(100).decimalPlaces(4).toNumber(),
      },
      {
        aprType: "SINGLE",
        aprMetadata: `pendlePt_${config.underlyingSymbol}`,
        apr: ptScaledImpliedApy.times(100).decimalPlaces(4).toNumber(),
      },
      {
        aprType: "SINGLE",
        aprMetadata: "pendle",
        apr: maxLpRewardApy
          .times(100)
          .times(scalingFactor)
          .decimalPlaces(4)
          .toNumber(),
      },
    ];
    // single apr
    const apr: TotalAprOutput = sumAprOutputArray(scaledMultiApr);
    ctx.eventLogger.emit("protocol_state", {
      triggerEvent,
      // protocol status
      sub_protocol_id: subProtocol.type,
      supply: balance,
      supplyBreakdown: JSON.stringify(balanceBreakdown),
      exchangeRate,
      rateLastUpdatedAt,
      apr: JSON.stringify(apr),
      aprBreakdown: JSON.stringify(scaledMultiApr),
      //   tokenPrices: JSON.stringify(poolState.usdPrices),
      //   tokenToSupplyRatios: JSON.stringify(poolState.tokenToSupplyRatios),
      // earnAPI
      supplyUsd: usdTvl,
    });
  });
}
