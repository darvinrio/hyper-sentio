import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { PoolState, RecurPoolState } from "./types.js";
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
import {
  AprOutput,
  SingleAprOutput,
} from "@swell-network/swentio-utils/dist/apr/types.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";

const config = configs[deploymentID];
const tokens = config.tokens;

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
    usdTvl,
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
  // non staked apr doesn't include obunni apr
  const totalApr = sumAprOutputArray(
    aprs.filter((apr) => apr.aprMetadata != AprMetaDataId.obunni),
  );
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
  // stake supply includes all aprs
  const totalAprIncentives = sumAprOutputArray(aprs);
  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.GAUGE,
    supply: stakedSupply,
    supplyBreakdown: JSON.stringify(stakedBreakdown),
    exchangeRate,
    rateLastUpdatedAt,
    apr: JSON.stringify(totalAprIncentives),
    aprBreakdown: JSON.stringify(poolState.apr),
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
  usdTvl: BigDecimal,
): Promise<AprOutput[]> {
  const rehypothecations = config.tokens.map((token) => token.hypothecation);
  const rehypothecationAprs = await Promise.all(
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
  // scaling rehypothecation apr to rehypothecated tvl
  const rehypothecatedAprs = rehypothecationAprs
    .map((apr, i) => {
      const rehypothecation = rehypothecations[i];
      const rehypothecatedBalance = rehypothecationBalances[i];
      const totalBalance = supplyBreakdown[i].native;
      const totalUsdBalance = supplyBreakdown[i].usd;
      const rehypothecatedApr = apr
        .times(rehypothecatedBalance)
        .div(totalBalance);
      const symbol = tokens[i].token.symbol;
      const scaledApr = rehypothecatedApr.times(totalUsdBalance).div(usdTvl);
      const metadataId = `${rehypothecation?.vaultType}_${symbol}`;
      return {
        aprType: "SINGLE",
        apr: scaledApr.decimalPlaces(4).toNumber(),
        aprMetadata: metadataId,
      } as SingleAprOutput;
    })
    .filter((item) => item.apr !== 0);

  const tokenAprs = await Promise.all(
    tokens.map((token) => getAPR(ctx, token)),
  );
  const tokenAprsScaled: AprOutput[] = tokenAprs
    .map((apr, i) => {
      const tokenUsd = supplyBreakdown[i].usd;
      const scaledApr = apr.times(tokenUsd).div(usdTvl);
      // const metadataId = getMetadataId(ctx, token)
      const metadataId = supplyBreakdown[i].symbol;
      return {
        aprType: "SINGLE",
        apr: scaledApr.decimalPlaces(4).toNumber(),
        aprMetadata: metadataId,
      } as SingleAprOutput;
    })
    .filter((item) => item.apr !== 0);

  const bunniPrice = await getOBunniPrice(ctx);
  const rewardRate = recurPoolState.rewardRate.scaleDown(24);
  const stakedSupply = recurPoolState.totalSupply.scaleDown(
    config.bunniDecimals,
  );
  const rewardApr = rewardRate
    .times(bunniPrice)
    .times(31536000)
    .times(stakedSupply.div(totalSupply))
    .div(usdTvl)
    .times(100);

  ctx.eventLogger.emit("apr_log", {
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    rehypothecatedAprs: JSON.stringify(rehypothecatedAprs),
    rehypothecationAprs: JSON.stringify(rehypothecationAprs),
    rehypothecationBalances: JSON.stringify(rehypothecationBalances),
    tokenAprs: JSON.stringify(tokenAprs),
    tokenAprsScaled: JSON.stringify(tokenAprsScaled),
    oBunniPrice: bunniPrice,
    stakedSupply: stakedSupply,
    rewardRate: rewardRate,
    rewardApr: rewardApr,
  });

  return [
    {
      aprType: "SINGLE",
      apr: rewardApr.decimalPlaces(4).toNumber(),
      aprMetadata: AprMetaDataId.obunni,
    },
    ...tokenAprsScaled,
    ...rehypothecatedAprs,
  ];
}
