import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext } from "@sentio/sdk/eth";
import { AaveLendingPoolProcessor } from "./types/eth/aavelendingpool.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { getAaveUIContractOnContext } from "./types/eth/aaveui.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";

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

async function logRates(
  ctx: EthContext,
  eventName: string,
  reserves: string[] = [],
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  if (reserves.length === 0) {
    reserves = config.whitelistedAtokens.map((a) => a.underlying.address);
  }

  // Fetching the Aave UI contract to get reserve data
  const UIProvider = getAaveUIContractOnContext(ctx, config.dataProvider);
  const reservesData = (
    await UIProvider.getReservesData(config.addressProvider)
  )[0].filter((reserve) => reserves.includes(reserve.underlyingAsset));

  const usdPrices = Object.fromEntries(
    await Promise.all(
      reservesData.map(async (reserve) => [
        reserve.underlyingAsset,
        await getUsdExchangeRate(ctx, reserve.underlyingAsset),
      ]),
    ),
  ) as Record<string, BigDecimal>;
  const underlyingAprs = Object.fromEntries(
    await Promise.all(
      reservesData.map(async (reserve) => [
        reserve.underlyingAsset,
        await getAPR(ctx, reserve.underlyingAsset, Number(reserve.decimals)),
      ]),
    ),
  ) as Record<string, BigDecimal>;

  // manual work around to add whype price for kHYPE and wstHYPE
  if (!(HYPEREVM_TOKEN_ADDRESSES.WHYPE in usdPrices)) {
    usdPrices[HYPEREVM_TOKEN_ADDRESSES.WHYPE] = await getHypeUsdPrice(ctx);
  }

  const userPositionPromises = config.whitelistedAddresses
    ? config.whitelistedAddresses.map((address) => {
        return UIProvider.getUserReservesData(config.addressProvider, address);
      })
    : [];

  reservesData.map(async (reserveData) => {
    const decimals = reserveData.decimals;
    const symbol = reserveData.symbol;
    const aTokenAddress = reserveData.aTokenAddress;

    const supplySharePrice = reserveData.liquidityIndex.scaleDown(27);
    const supplyApr = reserveData.liquidityRate.scaleDown(27).times(100);
    const borrowApr = reserveData.variableBorrowRate.scaleDown(27).times(100);
    const borrowSharePrice = reserveData.variableBorrowIndex.scaleDown(27);
    const totalDebt = reserveData.totalScaledVariableDebt
      .scaleDown(decimals)
      .times(borrowSharePrice);
    const supply = totalDebt.plus(
      reserveData.availableLiquidity.scaleDown(decimals),
    );
    const lastUpdatedAt = reserveData.lastUpdateTimestamp;

    const usdPrice = usdPrices[reserveData.underlyingAsset];
    const underlyingApr = underlyingAprs[reserveData.underlyingAsset];
    const whitelistDetail = config.whitelistedAtokens.find(
      (aToken) => aToken.underlying.address === reserveData.underlyingAsset,
    );

    // @TODO:
    // Change underlyingSharePrice from HYPE manual dependency to dynamic
    // based on whitelistDetail
    let underlyingSharePrice = BigDecimal(1);
    if (!whitelistDetail) {
      ctx.eventLogger.emit("missing_whitelist", {
        message: `No whitelist detail found for ${reserveData.underlyingAsset}`,
        lseverity: LogLevel.ERROR,
      });
    } else {
      underlyingSharePrice = whitelistDetail.yieldAgainst
        ? usdPrice.div(usdPrices[whitelistDetail.yieldAgainst.address])
        : BigDecimal(1);
    }

    const usdSupply = supply.times(usdPrice);
    const supplyAprBreakdown: AprOutput[] = [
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
    const supplyAprTotal = sumAprOutputArray(supplyAprBreakdown);
    const borrowAprBreakdown: AprOutput[] = [
      {
        aprType: "SINGLE" as const,
        apr: bigD2Num(borrowApr.negated()),
        aprMetadata: AprMetaDataId.hypurrfi_aave,
      },
      {
        aprType: "SINGLE" as const,
        apr: bigD2Num(underlyingApr.negated()),
        aprMetadata: symbol ?? "",
      },
    ].filter((item) => item.apr !== 0);
    const borrowAprTotal = sumAprOutputArray(borrowAprBreakdown);

    const vaultName = config.protocol + " " + config.prefix + symbol;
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
      lastUpdatedAt: Number(lastUpdatedAt),
      lastApr: supplyApr,
      lastRate: supplySharePrice,
      supply: supply,
      usdSupply: usdSupply,
      aprBreakdown: JSON.stringify(supplyAprBreakdown),
      aprTotal: JSON.stringify(supplyAprTotal),

      // Additional fields for Aave UI
      debt: totalDebt,
      borrowSharePrice: borrowSharePrice,
      supplySharePrice: supplySharePrice,
      borrowAprBreakdown: JSON.stringify(borrowAprBreakdown),
      borrowAprTotal: JSON.stringify(borrowAprTotal),
    });
  });


  // const balancePromises = config.whitelistedAddresses
  //   ? config.whitelistedAddresses.map((address) => {
  //       return aTokenContract.balanceOf(address);
  //     })
  //   : [];
  // const balances = await Promise.all(balancePromises);

  // balances.map((balance, index) => {
  //   if (balance === 0n) {
  //     return;
  //   }
  //   const balanceScaled = balance.scaleDown(aToken.underlying.decimals);
  //   const usdBalance = balanceScaled.times(usdPrice);
  //   ctx.eventLogger.emit("yieldBalance", {
  //     protocol_id: protocolId,
  //     vaultType: vaultType,
  //     vaultName: vaultName,
  //     vaultAddress: aToken.aToken,
  //     eventName: eventName,
  //     account: config.whitelistedAddresses?.[index] || "unknown",
  //     balance: balanceScaled,
  //     balanceUsd: usdBalance,
  //     lastUpdatedAt: Number(now),
  //     lastRate: currentRate,
  //     lastApr: supplyApr,
  //     aprBreakdown: JSON.stringify(aprBreakdown),
  //     aprTotal: JSON.stringify(aprTotal),
  //   });
  // });
}
