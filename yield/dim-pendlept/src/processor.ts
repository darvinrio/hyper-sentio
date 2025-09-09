import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import {
  getPendleMarketV3ContractOnContext,
  PendleMarketV3ProcessorTemplate,
} from "./types/eth/pendlemarketv3.js";
import { CommonDeployProcessor } from "./types/eth/commondeploy.js";
import { getSYContractOnContext } from "./types/eth/sy.js";
import { PendleMarketInfo } from "./schema/schema.js";
import { checksumAddress } from "viem";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);

const marketTemplate =
  new PendleMarketV3ProcessorTemplate().onEventUpdateImpliedRate(
    async (event, ctx) => {
      const { timestamp, lnLastImpliedRate } = event.args;
      const marketAddress = checksumAddress(ctx.address as `0x${string}`);
      const marketInfo = await ctx.store.get(PendleMarketInfo, marketAddress);
      if (!marketInfo) {
        console.warn(
          `Market info not found for address ${marketAddress}, skipping event processing.`,
        );
        return;
      }
      const expiry = marketInfo.expiry;
      const underlying = marketInfo.underlying;
      // time to maturity in seconds
      const timeToMaturity = (BigInt(expiry) - timestamp).asBigDecimal();
      const impliedRate = lnLastImpliedRate.scaleDown(18);

      const storeMarketInfo = new PendleMarketInfo({
        id: marketAddress,
        expiry: expiry,
        underlying: underlying,
        impliedRate: impliedRate, // initial rate set to 0
      });
      await ctx.store.upsert(storeMarketInfo);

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

CommonDeployProcessor.bind({
  network: config.network,
  address: config.commonDeploy,
  startBlock: config.startBlock,
})
  .onEventMarketDeployment(async (event, ctx) => {
    const { addrs, params } = event.args;
    const { SY, PT, YT, market } = addrs;
    const marketContract = getPendleMarketV3ContractOnContext(ctx, market);
    const syContract = getSYContractOnContext(ctx, SY);
    const underlyingInfo = await syContract.assetInfo();
    const underlying = underlyingInfo.assetAddress;
    if (!assets.includes(underlying)) {
      return;
    }
    const expiry = await marketContract.expiry();

    const marketInfo = new PendleMarketInfo({
      id: market,
      expiry: expiry,
      underlying: underlying,
      impliedRate: BigDecimal(0), // initial rate set to 0
    });
    await ctx.store.upsert(marketInfo);

    marketTemplate.bind(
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
  })
  .onTimeInterval(async (_, ctx) => {
    const marketInfos = await ctx.store.list(PendleMarketInfo);
    const now = BigInt(ctx.timestamp.getTime()) / 1000n;
    const infoPromises = marketInfos.map(async (marketInfo) => {
      const expiry = marketInfo.expiry;
      const impliedRate = marketInfo.impliedRate;
      const underlying = marketInfo.underlying;
      const timeToMaturity = (BigInt(expiry) - now).asBigDecimal();

      const exp_component = impliedRate
        .times(timeToMaturity) // to seconds
        .div(365 * 86400);

      const underlyingRate = await getUsdExchangeRate(ctx, underlying);

      ctx.eventLogger.emit("oracle", {
        exp_component: exp_component,
        underlying_rate: underlyingRate,
        // last_swap_rate: undefined,
      });
    });
    await Promise.all(infoPromises);
  });
