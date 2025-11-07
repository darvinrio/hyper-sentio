import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import {
  FraxLendPairProcessor,
  FraxLendPairProcessorTemplate,
} from "./types/eth/fraxlendpair.js";
import { FraxLendPairDeployerProcessor } from "./types/eth/fraxlendpairdeployer.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { FraxLendPairState } from "./schema/schema.js";
import {
  logAllAddressMarkets,
  logAllMarketRates,
  logOneAddress,
  logOnePair,
} from "./pair.js";
import { checksumAddress } from "viem";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);
const whitelistedAddresses = config.whitelistedAddresses || [];

const addCollateralFilters = whitelistedAddresses.map((addr) =>
  FraxLendPairProcessor.filters.AddCollateral(null, addr),
);
const borrowAssetFilters = whitelistedAddresses.map((addr) =>
  FraxLendPairProcessor.filters.BorrowAsset(addr),
);
const depositFilters = whitelistedAddresses.map((addr) =>
  FraxLendPairProcessor.filters.Deposit(null, addr),
);
const repayAssetFilters = whitelistedAddresses.map((addr) =>
  FraxLendPairProcessor.filters.RepayAsset(null, addr),
);
const repayAssetWithCollateralFilters = whitelistedAddresses.map((addr) =>
  FraxLendPairProcessor.filters.RepayAssetWithCollateral(addr),
);
const liquidateFilters = whitelistedAddresses.map((addr) =>
  FraxLendPairProcessor.filters.Liquidate(addr),
);
const withdrawFilters = whitelistedAddresses.map((addr) =>
  FraxLendPairProcessor.filters.Withdraw(null, null, addr),
);
const removeCollateralFilters = whitelistedAddresses.map((addr) =>
  FraxLendPairProcessor.filters.RemoveCollateral(null, null, null, addr),
);
const transferFilters = whitelistedAddresses.flatMap((addr) => [
  FraxLendPairProcessor.filters.Transfer(addr, null, null),
  FraxLendPairProcessor.filters.Transfer(null, addr, null),
]);

const fraxlendPairTemplate = new FraxLendPairProcessorTemplate()
  .onEventAddCollateral(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const account = event.args.borrower;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await logOneAddress(ctx, pair, account, event.name);
  }, addCollateralFilters)
  .onEventBorrowAsset(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const account = event.args._borrower;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await logOneAddress(ctx, pair, account, event.name);
  }, borrowAssetFilters)
  .onEventDeposit(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const account = event.args.owner;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await logOneAddress(ctx, pair, account, event.name);
  }, depositFilters)
  .onEventRepayAsset(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const account = event.args.borrower;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await logOneAddress(ctx, pair, account, event.name);
  }, repayAssetFilters)
  .onEventRepayAssetWithCollateral(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const account = event.args._borrower;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await logOneAddress(ctx, pair, account, event.name);
  }, repayAssetWithCollateralFilters)
  .onEventLiquidate(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const account = event.args._borrower;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await logOneAddress(ctx, pair, account, event.name);
  }, liquidateFilters)
  .onEventRemoveCollateral(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const account = event.args._borrower;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await logOneAddress(ctx, pair, account, event.name);
  }, removeCollateralFilters)
  .onEventTransfer(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const updateAddresses = [event.args.from, event.args.to].filter((addr) =>
      whitelistedAddresses.includes(addr),
    );
    if (updateAddresses.length === 0) return;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await Promise.all(
      updateAddresses.map(async (addr) => {
        await logOneAddress(ctx, pair, addr, event.name);
      }),
    );
  }, transferFilters)
  .onEventWithdraw(async (event, ctx) => {
    if (ctx.blockNumber < config.startBlock) return;
    const account = event.args.owner;
    const pair = checksumAddress(ctx.address as `0x${string}`);
    await logOnePair(ctx, pair, event.name);
    await logOneAddress(ctx, pair, account, event.name);
  }, withdrawFilters);

FraxLendPairDeployerProcessor.bind({
  network: config.network,
  address: config.deployerFactory,
  startBlock: config.startBlock,
})
  .onEventLogDeploy(async (event, ctx) => {
    const {
      address_,
      asset,
      collateral,
      name,
      configData,
      immutables,
      customConfigData,
    } = event.args;

    const loanAsset = config.whitelistedAssets.find((a) => a.address === asset);
    if (!loanAsset) {
      ctx.eventLogger.emit("ignored_pair", {
        protocol_id: config.protocol,
        pair: address_,
        loanToken: asset,
        reason: "loan token not in whitelist",
        eventName: event.name,
        severity: LogLevel.WARNING,
      });
      return;
    }

    const vaultName = "FraxLend " + name;
    const protocolId =
      "fraxlend_" +
      loanAsset.symbol?.toLowerCase() +
      "_" +
      address_.substring(0, 6) +
      "_" +
      ctx.chainId;

    const [collateralDecimals, loanDecimals, collateralSymbol, loanSymbol] =
      await Promise.all([
        getERC20ContractOnContext(ctx, collateral)
          .decimals()
          .catch(() => 18n),
        getERC20ContractOnContext(ctx, asset).decimals(),
        getERC20ContractOnContext(ctx, collateral)
          .symbol()
          .catch(() => "unknown"),
        getERC20ContractOnContext(ctx, asset).symbol(),
      ]);

    const [collateralApr, underlyingApr] = await Promise.all([
      getAPR(ctx, collateral, Number(collateralDecimals)).catch(() =>
        BigDecimal(0),
      ),
      getAPR(ctx, asset, Number(loanDecimals)).catch(() => BigDecimal(0)),
    ]);

    const fraxlendPairState = new FraxLendPairState({
      id: address_,
      updatedAt: BigInt(ctx.timestamp.getTime() / 1000),
      vaultName: vaultName,
      protocolId: protocolId,
      collateralAsset: collateral,
      collateralDecimals: collateralDecimals,
      collateralSymbol: collateralSymbol,
      // collateralOracle: oracle,
      loanAsset: asset,
      loanDecimals: loanDecimals,
      loanSymbol: loanSymbol,
      collateralUsdPrice: BigDecimal(0),
      loanUsdPrice: BigDecimal(0),
      collateralUnderlyingApr: collateralApr,
      loanUnderlyingApr: underlyingApr,
      supplyApy: BigDecimal(0),
      borrowApy: BigDecimal(0),
      loanToSharesRatio: BigDecimal(1),
      supplyToSharesRatio: BigDecimal(1),
    });

    const startingBlock =
      ctx.blockNumber > config.startBlock ? ctx.blockNumber : config.startBlock;
    fraxlendPairTemplate.bind(
      {
        address: address_,
        startBlock: startingBlock,
      },
      ctx,
    );
    await ctx.store.upsert(fraxlendPairState);
  })
  .onTimeInterval(
    async (_, ctx) => {
      if (ctx.blockNumber < config.startBlock) return;
      await logAllMarketRates(ctx, "TimeInterval");
      await logAllAddressMarkets(ctx, "TimeInterval", whitelistedAddresses);
    },
    4 * 60,
    4 * 60,
  );
