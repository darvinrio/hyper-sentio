import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getCurveStableSwapNGContractOnContext } from "./types/eth/curvestableswapng.js";
import { PoolState } from "./types.js";
import { PoolAprState, PositionType } from "./schema/schema.js";
import { getLiquidityGaugeV6ContractOnContext } from "./types/eth/liquiditygaugev6.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<PoolState> {
  const tokens = config.tokens;
  const tokenPrices: BigDecimal[] = await Promise.all(
    tokens.map((token) => BigDecimal(1)),
    // tokens.map((token) => oracle.getUsdExchangeRate(ctx, token.token.address)),
  );
  const pool = getCurveStableSwapNGContractOnContext(ctx, config.poolAddress);
  const promises = [
    pool.totalSupply(),
    config.gauge ? pool.balanceOf(config.gauge.address) : 0n,
    config.convex && config.gauge
      ? getLiquidityGaugeV6ContractOnContext(
          ctx,
          config.gauge?.address,
        ).balanceOf(config.convex.voterProxy)
      : 0n,
    ...tokens.map((token, i) => pool.balances(i)),
  ];

  const [rawSupply, rawGaugeBalance, rawConvexBalance, ...balances] =
    await Promise.all(promises);
  const supply = rawSupply.scaleDown(config.poolDecimals);

  let usdTvl = BigDecimal(0);
  let tokenToSupplyRatios: BigDecimal[] = [];
  const supplyBreakdown: BalanceOutput[] = await Promise.all(
    tokens.map(async (tokenInfo, i) => {
      const tokenPrice = tokenPrices[i];
      const tokenBalance = balances[i].scaleDown(tokenInfo.token.decimals);
      const usd = tokenBalance.times(tokenPrice);

      usdTvl = usdTvl.plus(usd);
      tokenToSupplyRatios.push(tokenBalance.div(supply));

      return {
        token: tokenInfo.token.address,
        symbol: tokenInfo.token.symbol ?? "",
        native: tokenBalance,
        usd,
      };
    }),
  );

  const [aprs, exchangeRate, rateLastUpdatedAt] = await getCurveAprs(
    ctx,
    triggerEvent,
  );
  const poolState = {
    supply: supply,
    supplyBreakdown: supplyBreakdown,
    apr: aprs,
    usdPrices: tokenPrices,
    tokenToSupplyRatios,
    // emissionPerStaked: emissionPerStaked,
  };
  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.LP,
    supply: supply,
    supplyBreakdown: JSON.stringify(poolState.supplyBreakdown),
    exchangeRate,
    rateLastUpdatedAt,
    apr: JSON.stringify(poolState.apr),
    tokenPrices: JSON.stringify(tokenPrices),
    tokenToSupplyRatios: JSON.stringify(tokenToSupplyRatios),
    // earnAPI
    supplyUsd: usdTvl,
  });
  logOthers(ctx, poolState, triggerEvent, exchangeRate, rateLastUpdatedAt, [
    {
      type: PositionType.GAUGE,
      balance: rawGaugeBalance.scaleDown(config.poolDecimals),
    },
    {
      type: PositionType.CONVEX,
      balance: rawConvexBalance.scaleDown(config.poolDecimals),
    },
  ]);
  return poolState;
}

function logOthers(
  ctx: EthContext,
  poolState: PoolState,
  triggerEvent: string,
  exchangeRate: BigDecimal,
  rateLastUpdatedAt: BigInt,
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
    ctx.eventLogger.emit("protocol_state", {
      triggerEvent,
      // protocol status
      sub_protocol_id: subProtocol.type,
      supply: balance,
      supplyBreakdown: JSON.stringify(balanceBreakdown),
      exchangeRate,
      rateLastUpdatedAt,
      apr: JSON.stringify(poolState.apr),
      tokenPrices: JSON.stringify(poolState.usdPrices),
      tokenToSupplyRatios: JSON.stringify(poolState.tokenToSupplyRatios),
      // earnAPI
      supplyUsd: usdTvl,
    });
  });
}

async function getCurveAprs(
  ctx: EthContext,
  triggerEvent: string,
): Promise<[AprOutput[], BigDecimal, BigInt]> {
  const prevAprState = await ctx.store.get(PoolAprState, "latest");
  const prevApr = prevAprState ? prevAprState.apr : BigDecimal(0);
  const prevRate = prevAprState ? prevAprState.virtualPrice : BigDecimal(1);
  const timeNow = BigInt(ctx.timestamp.getTime());
  const timeThen = prevAprState ? prevAprState.updatedAt : timeNow;
  if (triggerEvent != "TimeInterval") {
    return [
      [
        {
          aprType: "SINGLE",
          apr: prevApr.decimalPlaces(4).toNumber(),
          aprMetadata: "curve_dex",
        },
      ],
      prevRate,
      timeThen,
    ];
  }

  const pool = getCurveStableSwapNGContractOnContext(ctx, config.poolAddress);
  const currentRate = (
    await pool.get_virtual_price().catch(() => {
      return 10n ** BigInt(config.poolDecimals);
    })
  ).scaleDown(config.poolDecimals);
  const timeDiff = (timeNow - timeThen) / 1000n;
  const timeFactor = BigDecimal(31536000).div(timeDiff.asBigDecimal());
  const newApr = currentRate
    .div(prevRate)
    .pow(timeFactor)
    .minus(1)
    .times(100)
    .decimalPlaces(6);
  const newAprState = new PoolAprState({
    id: "latest",
    virtualPrice: currentRate,
    apr: newApr,
    updatedAt: timeNow,
  });
  await ctx.store.upsert(newAprState);

  return [
    [
      {
        aprType: "SINGLE",
        apr: newApr.decimalPlaces(4).toNumber(),
        aprMetadata: "curve_dex",
      },
    ],
    currentRate,
    timeNow,
  ];
}
