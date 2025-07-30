import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { PoolState } from "./types.js";
import { PoolAprState, PositionType } from "./schema/schema.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import {
  AprOutput,
  SingleAprOutput,
} from "@swell-network/swentio-utils/dist/apr/types.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import {
  AprMetaDataId,
  getMetadataId,
} from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { aprTypes } from "@swell-network/swentio-utils";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { getStablePoolContractOnContext } from "./types/eth/stablepool.js";
import { getVault3ContractOnContext } from "./types/eth/vault3.js";
import { getIncentivesGaugeContractOnContext } from "./types/eth/incentivesgauge.js";
import { getVault3ExtensionContractOnContext } from "./types/eth/vault3extension.js";

const config = configs[deploymentID];
const tokens = config.tokens;

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<PoolState> {
  const tokenPrices: BigDecimal[] = await Promise.all(
    tokens.map((token) => BigDecimal(1)),
    // tokens.map((token) => oracle.getUsdExchangeRate(ctx, token.token.address)),
  );
  const pool = getStablePoolContractOnContext(ctx, config.poolAddress);
  const vault = getVault3ExtensionContractOnContext(ctx, config.vaultAddress);

  const promises = [
    pool.totalSupply(),
    config.gauge ? pool.balanceOf(config.gauge.address) : 0n,
    config.aura && config.gauge
      ? getIncentivesGaugeContractOnContext(
          ctx,
          config.gauge?.address,
        ).balanceOf(config.aura.voterProxy)
      : 0n,
  ];

  const [rawSupply, rawGaugeBalance, rawConvexBalance] =
    await Promise.all(promises);
  const supply = rawSupply.scaleDown(config.poolDecimals);
  const balances = (await vault.getPoolTokenInfo(config.poolAddress))
    .balancesRaw;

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

  const [aprs, exchangeRate, rateLastUpdatedAt] = await getBalancerAprs(
    ctx,
    triggerEvent,
    supplyBreakdown,
    usdTvl,
  );
  const totalApr = sumAprOutputArray(aprs);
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
    apr: JSON.stringify(totalApr),
    aprBreakdown: JSON.stringify(poolState.apr),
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
      type: PositionType.AURA,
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

    const totalApr = sumAprOutputArray(poolState.apr);
    ctx.eventLogger.emit("protocol_state", {
      triggerEvent,
      // protocol status
      sub_protocol_id: subProtocol.type,
      supply: balance,
      supplyBreakdown: JSON.stringify(balanceBreakdown),
      exchangeRate,
      rateLastUpdatedAt,
      apr: JSON.stringify(totalApr),
      aprBreakdown: JSON.stringify(poolState.apr),
      tokenToSupplyRatios: JSON.stringify(poolState.tokenToSupplyRatios),
      // earnAPI
      supplyUsd: usdTvl,
    });
  });
}

async function getBalancerAprs(
  ctx: EthContext,
  triggerEvent: string,
  balanceBreakdown: BalanceOutput[],
  usdTvl: BigDecimal,
): Promise<[AprOutput[], BigDecimal, BigInt]> {
  const currentTime = BigInt(ctx.timestamp.getTime()) / 1000n; // seconds
  const secondsIn4Hour = 4n * 60n * 60n;
  const current4Hour = currentTime / secondsIn4Hour;
  const id = current4Hour.toString();
  const id24HrsAgo = (current4Hour - 6n).toString();

  const prevAprState = await ctx.store.get(PoolAprState, id);
  const prevDexApr = prevAprState ? prevAprState.dexApr : BigDecimal(0);
  const prevExchangeRate = prevAprState
    ? prevAprState.virtualPrice
    : BigDecimal(1);
  const timeNow = BigInt(ctx.timestamp.getTime());
  const timeThen = prevAprState ? prevAprState.updatedAt : timeNow;
  const prevTokenAprs = prevAprState ? prevAprState.tokenAprs : [];
  const prevtokenAprsScaled: AprOutput[] = prevTokenAprs
    .map((apr, i) => {
      const tokenUsd = balanceBreakdown[i].usd;
      // const token = balanceBreakdown[i].token
      const scaledApr = apr.times(tokenUsd).div(usdTvl);
      // const metadataId = getMetadataId(ctx, token)
      const metadataId = balanceBreakdown[i].symbol;
      return {
        aprType: "SINGLE",
        apr: scaledApr.decimalPlaces(4).toNumber(),
        aprMetadata: metadataId,
      } as SingleAprOutput;
    })
    .filter((item) => item.apr !== 0);
  if (triggerEvent != "TimeInterval") {
    return [
      [
        {
          aprType: "SINGLE",
          apr: prevDexApr.decimalPlaces(4).toNumber(),
          aprMetadata: AprMetaDataId.bal_dex,
        },
        ...prevtokenAprsScaled,
      ],
      prevExchangeRate,
      timeThen,
    ];
  }

  const pool = getStablePoolContractOnContext(ctx, config.poolAddress);
  const currentExchangeRate = (
    await pool.getRate().catch(() => {
      return 10n ** BigInt(config.poolDecimals);
    })
  ).scaleDown(config.poolDecimals);

  const dayAgoState = await ctx.store.get(PoolAprState, id24HrsAgo);
  const deltaRate = dayAgoState
    ? currentExchangeRate.div(dayAgoState.virtualPrice)
    : BigDecimal(0);
  const newApr = deltaRate.eq(0)
    ? BigDecimal(0)
    : deltaRate.pow(365).minus(1).times(100);

  const tokenAprs = await Promise.all(
    tokens.map((token) => getAPR(ctx, token)),
  );

  const tokenAprsScaled: AprOutput[] = tokenAprs
    .map((apr, i) => {
      const tokenUsd = balanceBreakdown[i].usd;
      // const token = balanceBreakdown[i].token
      const scaledApr = apr.times(tokenUsd).div(usdTvl);
      // const metadataId = getMetadataId(ctx, token)
      const metadataId = balanceBreakdown[i].symbol;
      return {
        aprType: "SINGLE",
        apr: scaledApr.decimalPlaces(4).toNumber(),
        aprMetadata: metadataId,
      } as SingleAprOutput;
    })
    .filter((item) => item.apr !== 0);

  ctx.eventLogger.emit("apr_log", {
    currentExchangeRate,
    prevExchangeRate: dayAgoState?.virtualPrice,
    newApr,
    prevDexApr,
    prevTimestamp: dayAgoState?.updatedAt,
    id,
    id24HrsAgo,
  });

  const newAprState = new PoolAprState({
    id: id,
    virtualPrice: currentExchangeRate,
    dexApr: newApr,
    tokenAprs: tokenAprs,
    updatedAt: timeNow,
  });
  await ctx.store.upsert(newAprState);

  return [
    [
      {
        aprType: "SINGLE",
        apr: newApr.decimalPlaces(4).toNumber(),
        aprMetadata: AprMetaDataId.bal_dex,
      },
      ...tokenAprsScaled,
    ],
    currentExchangeRate,
    timeNow,
  ];
}
