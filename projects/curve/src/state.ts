import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { oracle, types } from "@swell-network/swentio-utils";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getCurveStableSwapNGContractOnContext } from "./types/eth/curvestableswapng.js";
import { AprOutput, BalanceOutput, PoolState } from "./types.js";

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
    ...tokens.map((token, i) => pool.balances(i)),
  ];

  const [rawSupply, ...balances] = await Promise.all(promises);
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
  const protocolStatus = {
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
    supply: supply,
    supplyBreakdown: JSON.stringify(protocolStatus.supplyBreakdown),
    apr: JSON.stringify(protocolStatus.apr),
    tokenPrices: JSON.stringify(tokenPrices),
    tokenToSupplyRatios: JSON.stringify(tokenToSupplyRatios),
    // earnAPI
    supplyUsd: usdTvl,
  });

  return protocolStatus;
}
