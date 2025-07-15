import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { AprOutput, BalanceOutput, PoolState } from "./types.js";
import { getBunniHubContractOnContext } from "./types/eth/bunnihub.js";
import { getBunniTokenContractOnContext } from "./types/eth/bunnitoken.js";
import { PositionType } from "./schema/schema.js";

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
  const bunniHub = getBunniHubContractOnContext(ctx, config.bunniHub);
  const bunniToken = getBunniTokenContractOnContext(ctx, config.bunniToken);
  const rawSupply = await bunniToken.totalSupply();
  const supply = rawSupply.scaleDown(config.bunniDecimals);
  const bunniPoolBalances = await bunniHub.poolBalances(config.poolId);
  // const bunniPoolState = await bunniHub.poolState(config.poolId)

  const balances = bunniPoolBalances;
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

  // const [aprs, exchangeRate, rateLastUpdatedAt] = await getBunniAprs(
  //   ctx,
  //   triggerEvent,
  // );
  const aprs: AprOutput[] = [];
  const exchangeRate = BigDecimal(1);
  const rateLastUpdatedAt = BigInt(ctx.timestamp.getTime());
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
  return poolState;
}
