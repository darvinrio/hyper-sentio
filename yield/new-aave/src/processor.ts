import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext } from "@sentio/sdk/eth";
import {
  AaveLendingPoolProcessor,
  getAaveLendingPoolContractOnContext,
  ReserveDataUpdatedEventObject,
} from "./types/eth/aavelendingpool.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { AToken, ReserveData } from "./types.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { LogLevel } from "@sentio/sdk";
import { getAaveUIContractOnContext } from "./types/eth/aaveui.js";

const config = configs[deploymentID];
const vaultType = "Aave";

const reserveFilters = config.whitelistedAtokens.map((aToken) => {
  return AaveLendingPoolProcessor.filters.ReserveDataUpdated(
    aToken.underlying.address,
  );
});

AaveLendingPoolProcessor.bind({
  address: config.lendingPool,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventReserveDataUpdated(async (event, ctx) => {
    await logRates(ctx, event.name, [event.args.reserve]);
  }, reserveFilters)
  .onTimeInterval(
    async (_, ctx) => {
      await logRates(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

async function logRates(ctx: EthContext, eventName: string, reserves: string[] = []) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);

  if (reserves.length === 0) {
    reserves = config.whitelistedAtokens.map(a => a.underlying.address);
  }

  // Fetching the Aave UI contract to get reserve data
  const UIProvider = getAaveUIContractOnContext(ctx, config.dataProvider);
  const reservesData = (await UIProvider.getReservesData(config.addressProvider))[0].filter(
    (reserve) => reserves.includes(reserve.underlyingAsset),
  );
  const userPositionPromises = config.whitelistedAddresses ? 
    config.whitelistedAddresses.map((address) => {
      return UIProvider.getUserReservesData(config.addressProvider, address);
    }) : []

  reservesData.map(async (reserveData) => {
    const supplySharePrice = reserveData.liquidityIndex.scaleDown(27);
    const supplyApr = reserveData.liquidityRate.scaleDown(27).times(100);
    const decimals = reserveData.decimals;
    const supply = reserveData.availableLiquidity.scaleDown(decimals);
    const symbol = reserveData.symbol;
    const aTokenAddress = reserveData.aTokenAddress;
    const usdSupply = supply
      .times(usdPrice);

    const aprBreakdown: AprOutput[] = [
      {
        aprType: "SINGLE" as const,
        apr: bigD2Num(supplyApr),
        aprMetadata: AprMetaDataId.hypurrfi_aave,
      },
      {
        aprType: "SINGLE" as const,
        apr: bigD2Num(underlyingApr),
        aprMetadata: symbol ?? "",
      },
    ].filter((item) => item.apr !== 0);
    const aprTotal = sumAprOutputArray(aprBreakdown);


    const vaultName =
      config.protocol + " " + config.prefix + symbol;
    const protocolId =
      config.protocol.toLowerCase() +
      "_" +
      (config.prefix + symbol).toLowerCase() +
      "_" +
      ctx.chainId;

    ctx.eventLogger.emit("yieldAPR", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: vaultName,
      vaultAddress: aTokenAddress,
      oracleAddress: config.lendingPool,
      eventName: eventName,
      lastUpdatedAt: Number(now),
      lastApr: supplyApr,
      lastRate: supplySharePrice,
      supply: supply,
      usdSupply: usdSupply,
      aprBreakdown: JSON.stringify(aprBreakdown),
      aprTotal: JSON.stringify(aprTotal),
    });
  })

  const balancePromises = config.whitelistedAddresses
    ? config.whitelistedAddresses.map((address) => {
        return aTokenContract.balanceOf(address);
      })
    : [];
  const balances = await Promise.all(balancePromises);



  balances.map((balance, index) => {
    if (balance === 0n) {
      return;
    }
    const balanceScaled = balance.scaleDown(aToken.underlying.decimals);
    const usdBalance = balanceScaled.times(usdPrice);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: vaultName,
      vaultAddress: aToken.aToken,
      eventName: eventName,
      account: config.whitelistedAddresses?.[index] || "unknown",
      balance: balanceScaled,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(now),
      lastRate: currentRate,
      lastApr: supplyApr,
      aprBreakdown: JSON.stringify(aprBreakdown),
      aprTotal: JSON.stringify(aprTotal),
    });
  });
}

async function getReserveInfo(
  ctx: EthContext,
  aToken: AToken,
  eventReserveData?: ReserveDataUpdatedEventObject|undefined,
): Promise<ReserveData> {
  if (eventReserveData) {
    return {
      liquidityIndex: eventReserveData.liquidityIndex,
      liquidityRate: eventReserveData.liquidityRate,
    };
  }
  const lendingPoolContract = getAaveLendingPoolContractOnContext(
    ctx,
    config.lendingPool,
  );
  const reserveData = await lendingPoolContract.getReserveData(
    aToken.underlying.address,
  );
  return {
    liquidityIndex: reserveData.liquidityIndex,
    liquidityRate: reserveData.currentLiquidityRate,
  };
}