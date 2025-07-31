import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  AnswerUpdatedEventObject,
  FeedAggregatorProcessor,
} from "./types/eth/feedaggregator.js";
import { BigDecimal } from "@sentio/sdk";
import { AprState } from "./schema/schema.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

const config = configs[deploymentID];
const vaultType = "Midas";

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

async function updateApr(
  ctx: EthContext,
  newData: AnswerUpdatedEventObject,
  eventName: string,
) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
  const { supply, usdSupply } = await getSupply(ctx, eventName);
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
  ctx.eventLogger.emit("midasAprDebug", {
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.oracleAddress,
    eventName: eventName,
    roundId: roundId,
    answer: data.scaleDown(config.oracleDecimals),
    updatedAt: timestamp,
    answeredInRound: roundId,
  });

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.oracleAddress,
    eventName: eventName,
    lastUpdatedAt: timestamp,
    lastApr: annualizedApr,
    lastRate: data.scaleDown(config.oracleDecimals),
    supply: supply,
    usdSupply: usdSupply,
  });
}

async function logApr(ctx: EthContext, eventName: string) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
  const { supply, usdSupply } = await getSupply(ctx, eventName);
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

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.oracleAddress,
    eventName: eventName,
    lastUpdatedAt: lastState.timestamp,
    lastApr: lastState.apr,
    lastRate: lastState.data.scaleDown(config.oracleDecimals),
    supply: supply,
    usdSupply: usdSupply,
  });
}

async function getSupply(ctx: EthContext, eventName: string) {
  const vault = getERC20ContractOnContext(ctx, config.vaultAddress);
  const supply = (await vault.totalSupply()).scaleDown(config.vaultDecimals);
  const price = BigDecimal(1);

  return {
    supply: supply,
    usdSupply: supply.times(price),
  };
}
