import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { OverseerProcessor, RebaseEventObject } from "./types/eth/overseer.js";
import { AprState } from "./schema/schema.js";
import { getStHYPEContractOnContext } from "./types/eth/sthype.js";

const config = configs[deploymentID];
const vaultType = "Thunderhead";

OverseerProcessor.bind({
  network: config.network,
  startBlock: config.startBlock,
  address: config.overseerAddress,
})
  .onEventRebase(async (event, ctx) => {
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
  newData: RebaseEventObject,
  eventName: string,
) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
  if (!lastState) {
    lastState = new AprState({
      id: "lastUpdate",
      supply: 0n,
      apr: 0n,
      currentShareRate: 0n,
      timestamp: 0n,
    });
    await ctx.store.upsert(lastState);
  }
  const {
    currentSupply,
    newSupply,
    rebaseInterval,
    apr,
    currentShareRate,
    timeElapsed,
  } = newData;
  let annualizedApr = (apr / timeElapsed) * (365n * 24n * 60n * 60n) * 100n;
  if (lastState.timestamp === 0n) {
    annualizedApr = 0n;
  }

  const newState = new AprState({
    id: "lastUpdate",
    supply: newData.newSupply,
    apr: annualizedApr,
    currentShareRate: newData.currentShareRate,
    timestamp: BigInt(ctx.timestamp.getTime()),
  });
  await ctx.store.upsert(newState);

  ctx.eventLogger.emit("rebaseDebug", {
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.overseerAddress,
    eventName,
    currentSupply: currentSupply,
    newSupply: newSupply,
    rebaseInterval: rebaseInterval,
    apr: apr,
    currentShareRate: currentShareRate,
    timeElapsed: timeElapsed,
  });

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.overseerAddress,
    eventName: eventName,
    lastUpdatedAt: BigInt(ctx.timestamp.getTime()),
    lastApr: annualizedApr,
    lastRate: currentShareRate.scaleDown(config.decimals),
  });
}

async function logApr(ctx: EthContext, eventName: string) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
  if (!lastState) {
    lastState = new AprState({
      id: "lastUpdate",
      supply: 0n,
      apr: 0n,
      currentShareRate: 0n,
      timestamp: 0n,
    });
    await ctx.store.upsert(lastState);
  }

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.overseerAddress,
    eventName: eventName,
    lastUpdatedAt: lastState.timestamp,
    lastApr: lastState.apr,
    lastRate: lastState.currentShareRate.scaleDown(config.decimals),
  });

  const stHypeContract = getStHYPEContractOnContext(ctx, config.vaultAddress);
  const latestRate = await stHypeContract.balancePerShare();
  ctx.eventLogger.emit("yieldAPRTest", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.overseerAddress,
    eventName: eventName,
    lastUpdatedAt: BigInt(ctx.timestamp.getTime()),
    lastApr: lastState.apr,
    lastRate: latestRate.scaleDown(config.decimals),
  });
}
