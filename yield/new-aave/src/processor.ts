import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext } from "@sentio/sdk/eth";
import {
  AaveLendingPoolProcessor,
  BorrowEventFilter,
  RepayEventFilter,
  SupplyEventFilter,
  WithdrawEventFilter,
} from "./types/eth/aavelendingpool.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import {
  getAaveUIContractOnContext,
  IUiPoolDataProviderV3 as DefaultIUiPoolDataProviderV3,
} from "./types/eth/aaveui.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import {
  getAnotherAaveUIContractOnContext,
  IUiPoolDataProviderV3 as AnotherIUiPoolDataProviderV3,
} from "./types/eth/anotheraaveui.js";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";

const config = configs[deploymentID];
const vaultType = "Aave";
const defaultReserves = config.whitelistedAtokens.map(
  (a) => a.underlying.address,
);
const defaultAddress = config.whitelistedAddresses || [];
// const transferFilters = defaultAddress.flatMap((addr) => [
//   ERC20Processor.filters.Transfer(null, addr),
//   ERC20Processor.filters.Transfer(addr, null),
// ]);

// const reserveFilters = defaultReserves.map((underlying) => {
//   return AaveLendingPoolProcessor.filters.ReserveDataUpdated(underlying);
// });
const supplyFilters: SupplyEventFilter[] = [];
const withdrawFilters: WithdrawEventFilter[] = [];
const borrowFilters: BorrowEventFilter[] = [];
const repayFilters: RepayEventFilter[] = [];
defaultReserves.forEach((underlying) => {
  defaultAddress.forEach((address) => {
    supplyFilters.push(
      AaveLendingPoolProcessor.filters.Supply(underlying, null, address),
    );
    withdrawFilters.push(
      AaveLendingPoolProcessor.filters.Withdraw(underlying, address),
    );
    borrowFilters.push(
      AaveLendingPoolProcessor.filters.Borrow(underlying, null, address),
    );
    repayFilters.push(
      AaveLendingPoolProcessor.filters.Repay(underlying, address),
    );
  });
});

AaveLendingPoolProcessor.bind({
  address: config.lendingPool,
  network: config.network,
  startBlock: config.startBlock,
})
  // .onEventReserveDataUpdated(async (event, ctx) => {
  //   await logRates(ctx, event.name, [event.args.reserve]);
  // }, reserveFilters)
  .onEventSupply(async (event, ctx) => {
    await logRates(
      ctx,
      event.name,
      [event.args.reserve],
      [event.args.onBehalfOf],
    );
  }, supplyFilters)
  .onEventWithdraw(async (event, ctx) => {
    await logRates(ctx, event.name, [event.args.reserve], [event.args.user]);
  }, withdrawFilters)
  .onEventBorrow(async (event, ctx) => {
    await logRates(
      ctx,
      event.name,
      [event.args.reserve],
      [event.args.onBehalfOf],
    );
  }, borrowFilters)
  .onEventRepay(async (event, ctx) => {
    await logRates(ctx, event.name, [event.args.reserve], [event.args.user]);
  }, repayFilters)
  // .onEventLiquidationCall(async (event, ctx) => {
  //   await logRates(ctx, event.name, [event.args.], [event.args.user]);
  // }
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
  reserves: string[] = defaultReserves,
  addresses: string[] = defaultAddress,
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);

  // Fetching the Aave UI contract to get reserve data
  const UIProvider = config.noStableData
    ? getAnotherAaveUIContractOnContext(ctx, config.dataProvider)
    : getAaveUIContractOnContext(ctx, config.dataProvider);
  const result = await UIProvider.getReservesData(config.addressProvider).catch(
    (err) => {
      ctx.eventLogger.emit("ui_provider_error", {
        message: `Failed to fetch reserves data: ${err.message}`,
        severity: LogLevel.ERROR,
      });
      return [];
    },
  );

  const reservesData =
    result[0]?.filter((reserve) =>
      reserves.includes(reserve.underlyingAsset),
    ) || [];

  if (reservesData.length === 0) {
    return;
  }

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

  // add yieldAgainst prices for whitelistedAtokens
  const whitelistDetails = config.whitelistedAtokens.filter((aToken) =>
    reserves.includes(aToken.underlying.address),
  );
  await Promise.all(
    whitelistDetails.map(async (aToken) => {
      if (aToken.yieldAgainst && !(aToken.yieldAgainst.address in usdPrices)) {
        usdPrices[aToken.yieldAgainst.address] = await getUsdExchangeRate(
          ctx,
          aToken.yieldAgainst.address,
        );
      }
    }),
  );

  const usersReservesDataPromises = addresses.map(async (address) => {
    const [userReserveData] = await UIProvider.getUserReservesData(
      config.addressProvider,
      address,
    );
    return userReserveData.map((reserve) => ({
      wallet: address,
      reserveData: reserve,
    }));
  });

  // Only update user balances if there is a Supply, Withdraw, or TimeInterval event
  let flatUsersReservesData: {
    wallet: string;
    reserveData:
      | DefaultIUiPoolDataProviderV3.UserReserveDataStructOutput
      | AnotherIUiPoolDataProviderV3.UserReserveDataStructOutput;
  }[] = [];
  // if (["Supply", "Withdraw", "TimeInterval"].includes(eventName)) {
  flatUsersReservesData = (await Promise.all(usersReservesDataPromises)).flat();
  // }

  reservesData.map(async (reserveData) => {
    const decimals = reserveData.decimals;
    const symbol = reserveData.symbol;
    const aTokenAddress = reserveData.aTokenAddress;
    const debtTokenAddress = reserveData.variableDebtTokenAddress;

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
    const totalSupplySharePrice = supplySharePrice.times(underlyingSharePrice);
    const totalBorrowSharePrice = borrowSharePrice.times(underlyingSharePrice);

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
    const totalSupplyApr = supplyAprTotal.apr;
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
    const totalBorrowApr = borrowAprTotal.apr;

    const vaultName = config.protocol + " " + config.prefix + symbol;
    const debtVaultName = vaultName + " Debt";
    const protocolId =
      config.protocol.toLowerCase() +
      "_" +
      (config.prefix + symbol).toLowerCase() +
      "_" +
      ctx.chainId;
    const debtProtocolId = protocolId + "_debt";

    ctx.eventLogger.emit("yieldAPR", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: vaultName,
      vaultAddress: aTokenAddress,
      oracleAddress: config.lendingPool,
      eventName: eventName,
      lastUpdatedAt: Number(lastUpdatedAt),
      lastApr: totalSupplyApr,
      lastRate: totalSupplySharePrice,
      supply: supply,
      usdSupply: usdSupply,
      aprBreakdown: JSON.stringify(supplyAprBreakdown),
      aprTotal: JSON.stringify(supplyAprTotal),

      // Additional fields for Aave UI
      debt: totalDebt,
      borrowSharePrice: borrowSharePrice,
      supplySharePrice: supplySharePrice,
      underlyingSharePrice: underlyingSharePrice,
      borrowAprBreakdown: JSON.stringify(borrowAprBreakdown),
      borrowAprTotal: JSON.stringify(borrowAprTotal),
    });

    const reserveUserPositions = flatUsersReservesData.filter((userReserve) =>
      userReserve.reserveData.underlyingAsset.includes(
        reserveData.underlyingAsset,
      ),
    );

    // log user balances
    reserveUserPositions.map((userReserve) => {
      // do not log zero balance on time interval events
      if (
        userReserve.reserveData.scaledATokenBalance === 0n &&
        eventName === "TimeInterval"
      ) {
        return;
      }
      const balanceScaled = userReserve.reserveData.scaledATokenBalance
        .scaleDown(decimals)
        .times(supplySharePrice);
      const usdBalance = balanceScaled.times(usdPrice);
      ctx.eventLogger.emit("yieldBalance", {
        protocol_id: protocolId,
        vaultType: vaultType,
        vaultName: vaultName,
        vaultAddress: aTokenAddress,
        eventName: eventName,
        account: userReserve.wallet,
        balance: balanceScaled,
        balanceUsd: usdBalance,
        lastUpdatedAt: Number(now),
        lastRate: totalSupplySharePrice,
        lastApr: totalSupplyApr,
        aprBreakdown: JSON.stringify(supplyAprBreakdown),
        aprTotal: JSON.stringify(supplyAprTotal),
      });
    });

    // logging debt
    reserveUserPositions.map((userReserve) => {
      // do not log zero balance on time interval events
      if (
        userReserve.reserveData.scaledVariableDebt === 0n &&
        eventName === "TimeInterval"
      ) {
        return;
      }
      const debtBalanceScaled = userReserve.reserveData.scaledVariableDebt
        .scaleDown(decimals)
        .times(borrowSharePrice);
      const usdDebtBalance = debtBalanceScaled.times(usdPrice);
      ctx.eventLogger.emit("yieldBalance", {
        protocol_id: debtProtocolId,
        vaultType: vaultType,
        vaultName: debtVaultName,
        vaultAddress: debtTokenAddress,
        eventName: eventName,
        account: userReserve.wallet,
        balance: debtBalanceScaled.negated(),
        balanceUsd: usdDebtBalance.negated(),
        lastUpdatedAt: Number(now),
        lastRate: totalBorrowSharePrice,
        lastApr: totalBorrowApr,
        aprBreakdown: JSON.stringify(borrowAprBreakdown),
        aprTotal: JSON.stringify(borrowAprTotal),
      });
    });
  });
}
