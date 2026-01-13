import { EthContext } from "@sentio/sdk/eth";
import { FeedAggregatorProcessor } from "./types/eth/feedaggregator.js";
import { BigDecimal } from "@sentio/sdk";
import { AprState } from "./schema/schema.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import {
  ERC20Processor,
  getERC20ContractOnContext,
} from "@sentio/sdk/eth/builtin/erc20";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { VaultConfig } from "./types.js";
import { HyperbeatPricerProcessor } from "./types/eth/hyperbeatpricer.js";

const config = configs[deploymentID];
const vaultType = "Midas";

const transferFilters = config.whitelistedAddresses?.flatMap((address) => {
  return [
    ERC20Processor.filters.Transfer(null, address),
    ERC20Processor.filters.Transfer(address),
  ];
});

for (const vault of config.vaults) {
  ERC20Processor.bind({
    address: vault.vaultAddress,
    network: config.network,
    startBlock: vault.startBlock,
  })
    .onEventTransfer(async (event, ctx) => {
      const affectedAddys = [];
      if (
        config.whitelistedAddresses &&
        config.whitelistedAddresses.includes(event.args.from)
      ) {
        affectedAddys.push(event.args.from);
      }
      if (
        config.whitelistedAddresses &&
        config.whitelistedAddresses.includes(event.args.to)
      ) {
        affectedAddys.push(event.args.to);
      }
      await updateAddresses(ctx, vault, affectedAddys, event.name);
    }, transferFilters)
    .onTimeInterval(
      async (_, ctx) => {
        await logApr(ctx, vault, "TimeInterval");
      },
      4 * 60,
      4 * 60
    );

  FeedAggregatorProcessor.bind({
    network: config.network,
    startBlock: vault.startBlock,
    address: vault.midasOracleAddress,
    endBlock: vault.hbStartBlock,
  }).onEventAnswerUpdated(async (event, ctx) => {
    const { data, roundId, timestamp } = event.args;
    await updateApr(ctx, vault, data, roundId, timestamp, event.name);
  });

  if (vault.hbOracleAddress) {
    HyperbeatPricerProcessor.bind({
      network: config.network,
      startBlock: vault.hbStartBlock,
      address: vault.hbOracleAddress,
    }).onEventExchangeRateUpdated(async (event, ctx) => {
      const data = event.args.newExchangeRate;
      const roundId = 0n;
      const timestamp = BigInt(ctx.timestamp.getTime()) / 1000n;
      await updateApr(ctx, vault, data, roundId, timestamp, event.name);
    });
  }
}

async function updateAddresses(
  ctx: EthContext,
  vault: VaultConfig,
  addys: string[],
  eventName: string
) {
  let lastState = await ctx.store.get(AprState, vault.vaultAddress);
  const { supply, usdPrice, usdSupply } = await getSupply(
    ctx,
    vault,
    eventName
  );
  if (!lastState) {
    lastState = new AprState({
      id: vault.vaultAddress,
      roundId: -1n,
      data: 0n,
      timestamp: 0n,
      apr: BigDecimal(0),
    });
    await ctx.store.upsert(lastState);
  }

  const rate = lastState.data.scaleDown(vault.oracleDecimals);
  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: vault.id,
    vaultType: vaultType,
    vaultName: vault.vaultName,
    vaultAddress: vault.vaultAddress,
    oracleAddress: getCurrentOracleAddress(ctx, vault),
    eventName: eventName,
    lastUpdatedAt: lastState.timestamp,
    lastApr: lastState.apr,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply.times(rate),
  });

  await logBalances(
    ctx,
    vault,
    eventName,
    addys,
    usdPrice,
    rate,
    lastState.apr
  );
}

async function updateApr(
  ctx: EthContext,
  vault: VaultConfig,
  // newData: AnswerUpdatedEventObject | ExchangeRateUpdatedEventObject,
  data: bigint,
  roundId: bigint,
  timestamp: bigint,
  eventName: string
) {
  let lastState = await ctx.store.get(AprState, vault.vaultAddress);
  const { supply, usdPrice, usdSupply } = await getSupply(
    ctx,
    vault,
    eventName
  );
  if (!lastState) {
    lastState = new AprState({
      id: vault.vaultAddress,
      roundId: -1n,
      data: 0n,
      timestamp: 0n,
      apr: BigDecimal(0),
    });
    await ctx.store.upsert(lastState);
  }

  const apr = BigInt(data) - lastState.data;
  const duration = BigInt(timestamp) - lastState.timestamp;
  let annualizedApr = apr
    .scaleDown(vault.oracleDecimals)
    .div(duration.asBigDecimal())
    .times(365 * 24 * 60 * 60)
    .times(100);
  if (lastState.timestamp == 0n) {
    annualizedApr = BigDecimal(0);
  }

  const newState = new AprState({
    id: vault.vaultAddress,
    roundId: roundId,
    data: data,
    timestamp: timestamp,
    apr: annualizedApr,
  });
  await ctx.store.upsert(newState);

  const rate = data.scaleDown(vault.oracleDecimals);
  ctx.eventLogger.emit("midasAprDebug", {
    vaultName: vault.vaultName,
    vaultAddress: vault.vaultAddress,
    oracleAddress: getCurrentOracleAddress(ctx, vault),
    eventName: eventName,
    roundId: roundId,
    answer: rate,
    updatedAt: timestamp,
    answeredInRound: roundId,
  });

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: vault.id,
    vaultType: vaultType,
    vaultName: vault.vaultName,
    vaultAddress: vault.vaultAddress,
    oracleAddress: getCurrentOracleAddress(ctx, vault),
    eventName: eventName,
    lastUpdatedAt: timestamp,
    lastApr: annualizedApr,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply.times(rate),
  });

  await logBalances(
    ctx,
    vault,
    eventName,
    config.whitelistedAddresses ?? [],
    usdPrice,
    rate,
    lastState.apr
  );
}

async function logApr(ctx: EthContext, vault: VaultConfig, eventName: string) {
  let lastState = await ctx.store.get(AprState, vault.vaultAddress);
  const { supply, usdPrice, usdSupply } = await getSupply(
    ctx,
    vault,
    eventName
  );
  if (!lastState) {
    lastState = new AprState({
      id: vault.vaultAddress,
      roundId: -1n,
      data: 0n,
      timestamp: 0n,
      apr: BigDecimal(0),
    });
    await ctx.store.upsert(lastState);
  }

  const rate = lastState.data.scaleDown(vault.oracleDecimals);
  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: vault.id,
    vaultType: vaultType,
    vaultName: vault.vaultName,
    vaultAddress: vault.vaultAddress,
    oracleAddress: getCurrentOracleAddress(ctx, vault),
    eventName: eventName,
    lastUpdatedAt: lastState.timestamp,
    lastApr: lastState.apr,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply.times(rate),
  });

  await logBalances(
    ctx,
    vault,
    eventName,
    config.whitelistedAddresses ?? [],
    usdPrice,
    rate,
    lastState.apr
  );
}

async function getSupply(
  ctx: EthContext,
  vault: VaultConfig,
  eventName: string
) {
  const vaultContract = getERC20ContractOnContext(ctx, vault.vaultAddress);
  const supply = (await vaultContract.totalSupply()).scaleDown(
    vault.vaultDecimals
  );
  const price = await getUsdExchangeRate(ctx, vault.underlyingToken);

  return {
    supply: supply,
    usdPrice: price,
    usdSupply: supply.times(price),
  };
}

async function logBalances(
  ctx: EthContext,
  vault: VaultConfig,
  eventName: string,
  addys: string[],
  usdPrice: BigDecimal,
  rate: BigDecimal,
  underlyingApr: BigDecimal
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const tokenContract = getERC20ContractOnContext(ctx, vault.vaultAddress);
  const balancePromises = addys
    ? addys.map((address) => {
        return tokenContract.balanceOf(address);
      })
    : [];
  const balances = await Promise.all(balancePromises);

  balances.map((balance, index) => {
    if (balance === 0n && eventName === "TimeInterval") {
      return;
    }
    const balanceScaled = balance.scaleDown(vault.vaultDecimals);
    const usdBalance = balanceScaled.times(usdPrice).times(rate);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: vault.id,
      vaultType: vaultType,
      vaultName: vault.vaultName,
      vaultAddress: vault.vaultAddress,
      eventName: eventName,
      account: addys?.[index] || "unknown",
      balance: balanceScaled,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(now),
      lastApr: underlyingApr,
      lastRate: rate,
      // aprBreakdown: JSON.stringify(aprBreakdown),
      // aprTotal: JSON.stringify(aprTotal),
    });
  });
}

function getCurrentOracleAddress(ctx: EthContext, vault: VaultConfig): string {
  if (!vault.hbOracleAddress || !vault.hbStartBlock) {
    return vault.midasOracleAddress;
  }
  if (ctx.blockNumber < vault.hbStartBlock) {
    return vault.midasOracleAddress;
  }
  return vault.hbOracleAddress;
}
