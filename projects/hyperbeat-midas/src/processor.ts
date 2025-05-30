import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  AnswerUpdatedEventObject,
  FeedAggregatorProcessor,
} from "./types/eth/feedaggregator.js";
import { BigDecimal } from "@sentio/sdk";
import { AprState } from "./schema/schema.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";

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
    24 * 60,
    24 * 60,
  );

async function updateApr(
  ctx: EthContext,
  newData: AnswerUpdatedEventObject,
  eventName: string,
) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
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
    .scaleDown(8)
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
    answer: data.scaleDown(8),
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
    lastRate: data.scaleDown(8),
  });
}

async function logApr(ctx: EthContext, eventName: string) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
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
    lastRate: lastState.data.scaleDown(8),
  });
}
