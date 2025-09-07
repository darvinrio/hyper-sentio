import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { MarketFactoryProcessor } from "./types/eth/marketfactory.js";
import {
  getPendleMarketV3ContractOnContext,
  PendleMarketV3ProcessorTemplate,
} from "./types/eth/pendlemarketv3.js";
import { CommonDeployProcessor } from "./types/eth/commondeploy.js";
import { getSYContract, getSYContractOnContext } from "./types/eth/sy.js";

const config = configs[deploymentID];

function getMarketTemplate(expiry: bigint, underlying: string) {
  return new PendleMarketV3ProcessorTemplate().onEventUpdateImpliedRate(
    async (event, ctx) => {
      const { timestamp, lnLastImpliedRate } = event.args;
      const timeToMaturity = (
        BigInt(expiry) / 1000n -
        timestamp
      ).asBigDecimal();
      const impliedRate = lnLastImpliedRate.scaleDown(18);

      const exp_component = impliedRate
        .times(timeToMaturity) // to seconds
        .div(365 * 86400);

      const underlyingRate = await getUsdExchangeRate(ctx, underlying);

      ctx.eventLogger.emit("oracle", {
        exp_component: exp_component,
        underlying_rate: underlyingRate,
        // last_swap_rate: undefined,
      });
    },
  );
}

CommonDeployProcessor.bind({
  network: config.network,
  address: config.commonDeploy,
  startBlock: config.startBlock,
}).onEventMarketDeployment(async (event, ctx) => {
  const { addrs, params } = event.args;
  const { SY, PT, YT, market } = addrs;
  const marketContract = getPendleMarketV3ContractOnContext(ctx, market);
  const syContract = getSYContractOnContext(ctx, SY);
  const underlyingInfo = await syContract.assetInfo();
  const underlying = underlyingInfo.assetAddress;
  const [expiry] = await Promise.all([marketContract.expiry()]);
  getMarketTemplate(expiry, underlying).bind(
    {
      address: market,
      startBlock: ctx.blockNumber,
    },
    ctx,
  );
  ctx.eventLogger.emit("new_market", {
    market: market,
    PT: PT,
    expiry: expiry,
    underlying: underlying,
  });
});
