import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { oracle, types } from "@swell-network/swentio-utils";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getCurveStableSwapNGContractOnContext } from "./types/eth/curvestableswapng.js";
import { AprOutput, BalanceOutput, PoolState } from "./types.js";
import { PositionType } from "./schema/schema.js";
import { getLiquidityGaugeV6ContractOnContext } from "./types/eth/liquiditygaugev6.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<PoolState> {
  const tokens = config.tokens;
  const tokenPrices: BigDecimal[] = await Promise.all(
    tokens.map((token) => oracle.getUsdExchangeRate(ctx, token.token.address)),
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

  const apr = BigDecimal(0);
  const aprs: AprOutput[] = [
    {
      aprId: "supply",
      apr: apr,
    },
  ];
  const poolState = {
    supply: supply,
    supplyBreakdown: supplyBreakdown,
    apr: aprs,
    usdPrices: tokenPrices,
    tokenToSupplyRatios,
    // emissionPerStaked: emissionPerStaked,
  };
  ctx.eventLogger.emit("protocolStatus", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.LP,
    supply: supply,
    supplyBreakdown: JSON.stringify(poolState.supplyBreakdown),
    apr: JSON.stringify(poolState.apr),
    tokenPrices: JSON.stringify(tokenPrices),
    tokenToSupplyRatios: JSON.stringify(tokenToSupplyRatios),
    // earnAPI
    supplyUsd: usdTvl,
  });
  logOthers(ctx, poolState, triggerEvent, [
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
    ctx.eventLogger.emit("protocolStatus", {
      triggerEvent,
      // protocol status
      sub_protocol_id: subProtocol.type,
      supply: balance,
      supplyBreakdown: JSON.stringify(poolState.supplyBreakdown),
      apr: JSON.stringify(poolState.apr),
      tokenPrices: JSON.stringify(poolState.usdPrices),
      tokenToSupplyRatios: JSON.stringify(poolState.tokenToSupplyRatios),
      // earnAPI
      supplyUsd: usdTvl,
    });
  });
}
