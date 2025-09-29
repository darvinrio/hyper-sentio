import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { AprState } from "./schema/schema.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import {
  BeHypeStakingCoreProcessor,
  ExchangeRatioUpdatedEventObject,
} from "./types/eth/behypestakingcore.js";
import {
  BeHypeProcessor,
  getBeHypeContractOnContext,
} from "./types/eth/behype.js";

const config = configs[deploymentID];
const vaultType = "BeHype";
const decimalAdj = 1000000000000000000n; // 1e18

BeHypeStakingCoreProcessor.bind({
  network: config.network,
  startBlock: config.startBlock,
  address: config.stakingCore,
})
  .onEventExchangeRatioUpdated(async (event, ctx) => {
    await updateApr(ctx, event.args, event.name);
  })
  .onEventDeposit(async (event, ctx) => {
    await logApr(ctx, event.name);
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
  newData: ExchangeRatioUpdatedEventObject,
  eventName: string,
) {
  const { newRatio, oldRatio, yearlyRateInBps } = newData;
  const newSupply = await getBeHypeContractOnContext(
    ctx,
    config.vaultAddress,
  ).totalSupply();
  const hypePrice = await getUsdExchangeRate(
    ctx,
    HYPEREVM_TOKEN_ADDRESSES.WHYPE,
  );
  const supply = newSupply.scaleDown(config.decimals);
  const usdSupply = supply
    .times(hypePrice)
    .times(newRatio.scaleDown(config.decimals));

  const newState = new AprState({
    id: "lastUpdate",
    supply: newSupply,
    apr: yearlyRateInBps,
    currentShareRate: newRatio,
    timestamp: BigInt(ctx.timestamp.getTime() / 1000),
  });
  await ctx.store.upsert(newState);

  ctx.eventLogger.emit("rebaseDebug", {
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.stakingCore,
    eventName,
    // currentSupply: currentSupply,
    newSupply: newSupply,
    // rebaseInterval: rebaseInterval,
    apr: yearlyRateInBps,
    currentShareRate: newRatio,
    // timeElapsed: timeElapsed,
  });

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.stakingCore,
    eventName: eventName,
    lastUpdatedAt: BigInt(ctx.timestamp.getTime() / 1000),
    lastApr: yearlyRateInBps.scaleDown(2),
    lastRate: newRatio.scaleDown(config.decimals),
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
  const newSupply = await getBeHypeContractOnContext(
    ctx,
    config.vaultAddress,
  ).totalSupply();
  const supply = newSupply.scaleDown(config.decimals);
  const usdSupply = supply
    .times(hypePrice)
    .times(lastState.currentShareRate.scaleDown(config.decimals));

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.stakingCore,
    eventName: eventName,
    lastUpdatedAt: lastState.timestamp,
    lastApr: lastState.apr.scaleDown(2),
    lastRate: lastState.currentShareRate.scaleDown(config.decimals),
    supply: supply,
    usdSupply: usdSupply,
    usdPrice: hypePrice,
  });
}
