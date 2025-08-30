import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { PendleMarketV3Processor } from "./types/eth/pendlemarketv3.js";
import {
  config,
  MULTICALL,
  Pendle_PY_LP_Oracle,
  START_BLOCK,
} from "./config.js";
import { getPendlePYLpOracleContractOnContext } from "./types/eth/pendlepylporacle.js";
import {
  getMultiCallContractOnContext,
  Multicall3,
} from "./types/eth/multicall.js";
import { BigDecimal } from "@sentio/sdk";
import { getHypeExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { PoolState } from "./schema/schema.js";

const durations = [
  { name: "90s", duration: 90 },
  { name: "5m", duration: 300 },
  { name: "15m", duration: 900 },
  { name: "30m", duration: 1800 },
  { name: "1h", duration: 3600 },
  { name: "4h", duration: 14400 },
  { name: "1d", duration: 86400 },
  // { name: "3d", duration: 259200 },
  // { name: "7d", duration: 604800 },
];

PendleMarketV3Processor.bind({
  network: EthChainId.HYPER_EVM,
  address: config.LP,
  startBlock: START_BLOCK,
})
  .onEventUpdateImpliedRate(async (event, ctx) => {
    const { timestamp, lnLastImpliedRate } = event.args;
    // pt_to_asset = 1/e^((implied_rate * time_to_maturity) / (365.0*86400))
    const timeToMaturity = (
      BigInt(config.expiry) / 1000n -
      timestamp
    ).asBigDecimal();
    const impliedRate = lnLastImpliedRate.scaleDown(18);

    const exp_component = impliedRate
      .times(timeToMaturity) // to seconds
      .div(365 * 86400);

    const [twapRates, underlyingRate, lastSwapRate] = await Promise.all([
      getTwapRates(ctx),
      getHypeExchangeRate(ctx, config.UNDERLYING),
      ctx.store
        .get(PoolState, "latest")
        .then((s) => s?.last_swap_rate ?? BigDecimal(0)),
    ]);

    ctx.eventLogger.emit("oracle", {
      last_swap_rate: lastSwapRate,
      exp_component: exp_component,
      underlying_rate: underlyingRate,
      // last_swap_rate: undefined,
      ...twapRates,
    });
    ctx.eventLogger.emit("pt_debug", {
      exp_component: exp_component,
      time_to_maturity: timeToMaturity,
      implied_rate: impliedRate,
    });
  })
  .onEventSwap(async (event, ctx) => {
    const { caller, receiver, netPtOut, netSyOut, netSyFee, netSyToReserve } =
      event.args;
    const ptOut = netPtOut.scaleDown(18).abs();
    const syOut = netSyOut.scaleDown(18).abs();
    const swapPtRate = ptOut.isZero() ? BigDecimal(0) : syOut.div(ptOut);
    const newState = new PoolState({
      id: "latest",
      last_swap_rate: swapPtRate,
    });

    const [twapRates, underlyingRate, slot0, nope] = await Promise.all([
      getTwapRates(ctx),
      getHypeExchangeRate(ctx, config.UNDERLYING),
      ctx.contract._storage(),
      ctx.store.upsert(newState),
    ]);

    // pt_to_asset = 1/e^((implied_rate * time_to_maturity) / (365.0*86400))
    const timeToMaturity = (
      BigInt(config.expiry) / 1000n -
      BigInt(ctx.timestamp.getTime()) / 1000n
    ).asBigDecimal();
    const impliedRate = slot0.lastLnImpliedRate.scaleDown(18);
    const exp_component = impliedRate
      .times(timeToMaturity) // to seconds
      .div(365 * 86400);

    ctx.eventLogger.emit("oracle", {
      last_swap_rate: swapPtRate,
      exp_component: exp_component,
      underlying_rate: underlyingRate,
      // last_swap_rate: undefined,
      ...twapRates,
    });
    ctx.eventLogger.emit("swap_debug", {
      caller: caller,
      receiver: receiver,
      pt_out: ptOut,
      sy_out: syOut,
      sy_fee: netSyFee.scaleDown(18),
      sy_to_reserve: netSyToReserve.scaleDown(18),
      swap_pt_rate: swapPtRate,
    });
  });

async function getTwapRates(ctx: EthContext) {
  const multiCall = getMultiCallContractOnContext(ctx, MULTICALL);
  const oracle = getPendlePYLpOracleContractOnContext(ctx, Pendle_PY_LP_Oracle);

  const allCalls: Promise<Multicall3.ResultStructOutput[]>[] = [];
  const calls = durations.map((d) => {
    return {
      target: Pendle_PY_LP_Oracle,
      callData: oracle.rawContract.interface.encodeFunctionData(
        "getPtToSyRate",
        [config.LP, d.duration],
      ),
    };
  });
  allCalls.push(multiCall.callStatic.tryAggregate(true, calls));

  let callOutputs: Multicall3.ResultStructOutput[] = [];
  try {
    callOutputs = (await Promise.all(allCalls)).flat();
  } catch (e) {
    ctx.eventLogger.emit("error", {
      message: "multicall failed",
      error: e,
      block: ctx.blockNumber,
    });
    return durations.reduce(
      (acc, cur) => {
        acc[cur.name] = BigDecimal(0);
        return acc;
      },
      {} as { [key: string]: BigDecimal },
    );
  }
  // const rates: {[key: string]: BigDecimal} = {}

  const rateArray = callOutputs.map((call, idx) => {
    if (call.success) {
      const decoded = oracle.rawContract.interface.decodeFunctionResult(
        "getPtToSyRate",
        call.returnData,
      );
      return {
        duration: durations[idx].name,
        rate: decoded[0].scaleDown(18),
      };
    }
    return { duration: durations[idx].name, rate: BigDecimal(0) };
  });

  const rates: { [key: string]: BigDecimal } = {};
  rateArray.forEach((item) => {
    rates[item.duration] = item.rate;
  });

  return rates;
}
