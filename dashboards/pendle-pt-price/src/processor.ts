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

const durations = [
  { name: "90s", duration: 90 },
  { name: "5m", duration: 300 },
  { name: "15m", duration: 900 },
  { name: "1h", duration: 3600 },
  { name: "4h", duration: 14400 },
  { name: "1d", duration: 86400 },
];

PendleMarketV3Processor.bind({
  network: EthChainId.HYPER_EVM,
  address: config.LP,
  startBlock: START_BLOCK,
}).onEventUpdateImpliedRate(async (event, ctx) => {
  const { timestamp, lnLastImpliedRate } = event.args;
  // pt_to_asset = 1/e^((implied_rate * time_to_maturity) / (365.0*86400))
  const timeToMaturity = (
    (BigInt(config.expiry)/1000n) - timestamp
  ).asBigDecimal();
  const impliedRate = lnLastImpliedRate.scaleDown(18);

  const exp_component = impliedRate
    .times(timeToMaturity) // to seconds
    .div(365 * 86400);

  const twapRate = await getTwapRates(ctx);

  ctx.eventLogger.emit("oracle", {
    exp_component: exp_component,
    time_to_maturity: timeToMaturity,
    implied_rate: impliedRate,
    ...twapRate,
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
  const callOutputs = (await Promise.all(allCalls)).flat();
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
