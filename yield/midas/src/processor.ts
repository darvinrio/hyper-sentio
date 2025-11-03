import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  AnswerUpdatedEventObject,
  FeedAggregatorProcessor,
} from "./types/eth/feedaggregator.js";
import { BigDecimal } from "@sentio/sdk";
import { AprState } from "./schema/schema.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import {
  ERC20Processor,
  getERC20ContractOnContext,
} from "@sentio/sdk/eth/builtin/erc20";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";

const config = configs[deploymentID];
const vaultType = "Midas";
const protocolId = deploymentID;

const transferFilters = config.whitelistedAddresses?.flatMap((address) => {
  return [
    ERC20Processor.filters.Transfer(null, address),
    ERC20Processor.filters.Transfer(address),
  ];
});

ERC20Processor.bind({
  address: config.vaultAddress,
  network: config.network,
  startBlock: config.startBlock,
}).onEventTransfer(async (event, ctx) => {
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
  await updateAddresses(ctx, affectedAddys, event.name);
}, transferFilters);

FeedAggregatorProcessor.bind({
  network: EthChainId.HYPER_EVM,
  startBlock: config.startBlock,
  address: config.oracleAddress,
})
  .onEventAnswerUpdated(async (event, ctx) => {
    await updateApr(ctx, event.args, event.name);
  })
  .onTimeInterval(
    async (_, ctx) => {
      await logApr(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

async function updateAddresses(
  ctx: EthContext,
  addys: string[],
  eventName: string,
) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
  const { supply, usdPrice, usdSupply } = await getSupply(ctx, eventName);
  if (!lastState) {
    lastState = new AprState({
      id: "lastUpdate",
      roundId: -1n,
      data: 0n,
      timestamp: 0n,
      apr: BigDecimal(0),
    });
    await ctx.store.upsert(lastState);
  }

  const rate = lastState.data.scaleDown(config.oracleDecimals);
  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.oracleAddress,
    eventName: eventName,
    lastUpdatedAt: lastState.timestamp,
    lastApr: lastState.apr,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply.times(rate),
  });

  await logBalances(ctx, eventName, addys, usdPrice, rate, lastState.apr);
}

async function updateApr(
  ctx: EthContext,
  newData: AnswerUpdatedEventObject,
  eventName: string,
) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
  const { supply, usdPrice, usdSupply } = await getSupply(ctx, eventName);
  if (!lastState) {
    lastState = new AprState({
      id: "lastUpdate",
      roundId: -1n,
      data: 0n,
      timestamp: 0n,
      apr: BigDecimal(0),
    });
    await ctx.store.upsert(lastState);
  }
  const apr = newData.data - lastState.data;
  const duration = newData.timestamp - lastState.timestamp;
  let annualizedApr = apr
    .scaleDown(config.oracleDecimals)
    .div(duration.asBigDecimal())
    .times(365 * 24 * 60 * 60)
    .times(100);
  if (lastState.timestamp == 0n) {
    annualizedApr = BigDecimal(0);
  }

  const newState = new AprState({
    id: "lastUpdate",
    roundId: newData.roundId,
    data: newData.data,
    timestamp: newData.timestamp,
    apr: annualizedApr,
  });
  await ctx.store.upsert(newState);

  const { data, roundId, timestamp } = newData;
  const rate = data.scaleDown(config.oracleDecimals);
  ctx.eventLogger.emit("midasAprDebug", {
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.oracleAddress,
    eventName: eventName,
    roundId: roundId,
    answer: rate,
    updatedAt: timestamp,
    answeredInRound: roundId,
  });

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.oracleAddress,
    eventName: eventName,
    lastUpdatedAt: timestamp,
    lastApr: annualizedApr,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply.times(rate),
  });

  await logBalances(
    ctx,
    eventName,
    config.whitelistedAddresses ?? [],
    usdPrice,
    rate,
    lastState.apr,
  );
}

async function logApr(ctx: EthContext, eventName: string) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
  const { supply, usdPrice, usdSupply } = await getSupply(ctx, eventName);
  if (!lastState) {
    lastState = new AprState({
      id: "lastUpdate",
      roundId: -1n,
      data: 0n,
      timestamp: 0n,
      apr: BigDecimal(0),
    });
    await ctx.store.upsert(lastState);
  }

  const rate = lastState.data.scaleDown(config.oracleDecimals);
  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.oracleAddress,
    eventName: eventName,
    lastUpdatedAt: lastState.timestamp,
    lastApr: lastState.apr,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply.times(rate),
  });

  await logBalances(
    ctx,
    eventName,
    config.whitelistedAddresses ?? [],
    usdPrice,
    rate,
    lastState.apr,
  );
}

async function getSupply(ctx: EthContext, eventName: string) {
  const vault = getERC20ContractOnContext(ctx, config.vaultAddress);
  const supply = (await vault.totalSupply()).scaleDown(config.vaultDecimals);
  const price = await getUsdExchangeRate(ctx, config.underlyingToken);

  return {
    supply: supply,
    usdPrice: price,
    usdSupply: supply.times(price),
  };
}

async function logBalances(
  ctx: EthContext,
  eventName: string,
  addys: string[],
  usdPrice: BigDecimal,
  rate: BigDecimal,
  underlyingApr: BigDecimal,
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const tokenContract = getERC20ContractOnContext(ctx, config.vaultAddress);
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
    const balanceScaled = balance.scaleDown(config.vaultDecimals);
    const usdBalance = balanceScaled.times(usdPrice).times(rate);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: config.vaultName,
      vaultAddress: config.vaultAddress,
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
