import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { OverseerProcessor, RebaseEventObject } from "./types/eth/overseer.js";
import { AprState } from "./schema/schema.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";

const config = configs[deploymentID];
const vaultType = "Thunderhead";
const decimalAdj = 1000000000000000000n; // 1e18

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
  const {
    currentSupply,
    newSupply,
    rebaseInterval,
    apr,
    currentShareRate,
    timeElapsed,
  } = newData;

  const hypePrice = await getUsdExchangeRate(
    ctx,
    HYPEREVM_TOKEN_ADDRESSES.WHYPE,
  );
  const supply = newSupply.scaleDown(config.decimals);
  const usdSupply = supply.times(hypePrice);

  const newState = new AprState({
    id: "lastUpdate",
    supply: newSupply,
    apr: apr,
    currentShareRate: currentShareRate,
    timestamp: BigInt(ctx.timestamp.getTime() / 1000),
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
    lastUpdatedAt: BigInt(ctx.timestamp.getTime() / 1000),
    lastApr: apr.scaleDown(2),
    lastRate: currentShareRate.scaleDown(config.decimals),
    supply: supply,
    usdSupply: usdSupply,
    usdPrice: hypePrice,
  });
}

async function logApr(ctx: EthContext, eventName: string) {
  let lastState = await ctx.store.get(AprState, "lastUpdate");
  if (!lastState) {
    lastState = new AprState({
      id: "lastUpdate",
      supply: 0n,
      apr: 0n,
      currentShareRate: decimalAdj,
      timestamp: BigInt(ctx.timestamp.getTime() / 1000),
    });
    await ctx.store.upsert(lastState);
  }
  const hypePrice = await getUsdExchangeRate(
    ctx,
    HYPEREVM_TOKEN_ADDRESSES.WHYPE,
  );
  const supply = lastState.supply.scaleDown(config.decimals);
  const usdSupply = supply.times(hypePrice);

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.overseerAddress,
    eventName: eventName,
    lastUpdatedAt: lastState.timestamp,
    lastApr: lastState.apr.scaleDown(2),
    lastRate: lastState.currentShareRate.scaleDown(config.decimals),
    supply: supply,
    usdSupply: usdSupply,
    usdPrice: hypePrice,
  });
}
