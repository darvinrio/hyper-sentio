import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import {
  PoolState,
  RecurPoolState,
} from "./types.js";
import {
  getBunniHubContractOnContext,
  PoolStateStructOutput,
} from "./types/eth/bunnihub.js";
import { getBunniTokenContractOnContext } from "./types/eth/bunnitoken.js";
import { PositionType } from "./schema/schema.js";
import { getEulerVaultApy } from "./euler.js";
import { getBunniMasterContractOnContext } from "./types/eth/bunnimaster.js";
import { getOBunniPrice } from "./bunni.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<PoolState> {
  const tokens = config.tokens;
  const tokenPrices: BigDecimal[] = await Promise.all(
    tokens.map((token) => getUsdExchangeRate(ctx, token)),
  );
  const bunniHub = getBunniHubContractOnContext(ctx, config.bunniHub);
  const bunniToken = getBunniTokenContractOnContext(ctx, config.bunniToken);
  const rawSupply = await bunniToken.totalSupply();
  const supply = rawSupply.scaleDown(config.bunniDecimals);
  const bunniPoolBalances = await bunniHub.poolBalances(config.poolId);
  const bunniPoolState = await bunniHub.poolState(config.poolId);
  const bunniMaster = getBunniMasterContractOnContext(ctx, config.bunniMaster);
  const recurPoolState = await bunniMaster.recurPoolStates(
    config.recurPoolKeyId ?? "",
  );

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
  const aprs: AprOutput[] = await getBunniAprs(
    ctx,
    bunniPoolState,
    recurPoolState,
    supplyBreakdown,
    supply,
  );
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
    apr: JSON.stringify([poolState.apr[0]]),
    tokenPrices: JSON.stringify(tokenPrices),
    tokenToSupplyRatios: JSON.stringify(tokenToSupplyRatios),
    // earnAPI
    supplyUsd: usdTvl,
  });

  const stakedSupply = recurPoolState.totalSupply.scaleDown(
    config.bunniDecimals,
  );

  let stakedUsd = BigDecimal(0);
  const stakedBreakdown = poolState.supplyBreakdown.map((tokenBalance) => {
    stakedUsd = stakedUsd.plus(
      tokenBalance.usd.times(stakedSupply).div(poolState.supply),
    );
    return {
      token: tokenBalance.token,
      symbol: tokenBalance.symbol,
      native: tokenBalance.native.times(stakedSupply).div(poolState.supply),
      usd: tokenBalance.usd.times(stakedSupply).div(poolState.supply),
    };
  });
  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.GAUGE,
    supply: stakedSupply,
    supplyBreakdown: JSON.stringify(stakedBreakdown),
    exchangeRate,
    rateLastUpdatedAt,
    apr: JSON.stringify([poolState.apr[1]]),
    tokenPrices: JSON.stringify(tokenPrices),
    tokenToSupplyRatios: JSON.stringify(tokenToSupplyRatios),
    // earnAPI
    supplyUsd: stakedUsd,
  });
  return poolState;
}

async function getBunniAprs(
  ctx: EthContext,
  bunniPoolState: PoolStateStructOutput,
  recurPoolState: RecurPoolState,
  supplyBreakdown: BalanceOutput[],
  totalSupply: BigDecimal,
): Promise<AprOutput[]> {
  const rehypothecations = config.tokens.map((token) => token.hypothecation);
  const aprs = await Promise.all(
    rehypothecations.map(async (rehypothecation) => {
      if (!rehypothecation) {
        return BigDecimal(0);
      }
      if (rehypothecation.vaultType === "euler") {
        return await getEulerVaultApy(ctx, rehypothecation.vault);
      }

      console.error("Bad Hypothecation params");
      throw new Error("Bad Hypothecation params");
    }),
  );

  const rehypothecationBalances = [
    bunniPoolState.reserve0.scaleDown(bunniPoolState.vault0Decimals),
    bunniPoolState.reserve1.scaleDown(bunniPoolState.vault1Decimals),
  ];
  const totalBalances = [supplyBreakdown[0].native, supplyBreakdown[1].native];
  const totalUsdBalances = [supplyBreakdown[0].usd, supplyBreakdown[1].usd];

  const rehypothecatedAprs = aprs.map((apr, i) => {
    const scaledApr = apr
      .times(rehypothecationBalances[i])
      .div(totalBalances[i]);
    return scaledApr;
  });

  const totalApr = calculateWeightedAPR(totalUsdBalances, rehypothecatedAprs);
  ctx.eventLogger.emit("apr_log", {
    aprs: JSON.stringify(aprs),
    rehypothecationBalances: JSON.stringify(rehypothecationBalances),
    totalBalances: JSON.stringify(totalBalances),
    totalUsdBalances: JSON.stringify(totalUsdBalances),
    rehypothecatedAprs: JSON.stringify(rehypothecatedAprs),
    totalApr: totalApr,
  });

  const bunniPrice = await getOBunniPrice(ctx);
  const rewardRate = recurPoolState.rewardRate.scaleDown(24);
  const usdTvl = supplyBreakdown[0].usd.plus(supplyBreakdown[1].usd);
  const stakedSupply = recurPoolState.totalSupply.scaleDown(
    config.bunniDecimals,
  );
  const rewardApr = rewardRate
    .times(bunniPrice)
    .times(31536000)
    .times(stakedSupply.div(totalSupply))
    .div(usdTvl)
    .times(100);

  return [
    {
      aprId: "supply",
      apr: totalApr,
    },
    {
      aprId: "reward",
      apr: rewardApr,
    },
  ];
}

function calculateWeightedAPR(
  balances: BigDecimal[],
  aprs: BigDecimal[],
): BigDecimal {
  if (balances.length !== aprs.length) {
    throw new Error(
      "Bunni APR: Balances and APRs arrays must have the same length",
    );
  }

  if (balances.length === 0) {
    throw new Error("Bunni APR: Arrays cannot be empty");
  }

  const totalBalance = balances.reduce(
    (sum, balance) => sum.plus(balance),
    BigDecimal(0),
  );

  if (totalBalance.eq(0)) {
    console.warn("Bunni APR: Total balance is zero");
    return BigDecimal(0);
  }

  const weightedAPR = balances
    .reduce((sum, balance, index) => {
      return sum.plus(balance.times(aprs[index]));
    }, BigDecimal(0))
    .div(totalBalance);

  return weightedAPR;
}
