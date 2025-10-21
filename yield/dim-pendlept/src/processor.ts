import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getPendleMarketV3ContractOnContext } from "./types/eth/pendlemarketv3.js";
import { CommonDeployProcessor } from "./types/eth/commondeploy.js";
import { getSYContractOnContext } from "./types/eth/sy.js";
import { PendleMarketInfo } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import { marketTemplate } from "./templates/market.template.js";
import { ptTemplate } from "./templates/pt.template.js";
import { isNullAddress } from "@sentio/sdk/eth";
import { getPTContractOnContext } from "./types/eth/pt.js";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);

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
    const ptContract = getPTContractOnContext(ctx, PT);
    const [underlyingInfo, decimals, ptName] = await Promise.all([
      syContract.assetInfo(),
      syContract.decimals(),
      ptContract.symbol(),
    ]);
    const name = ptName.replace("PT ", "").replace("-", "_");
    const underlying = isNullAddress(underlyingInfo.assetAddress)
      ? (config.nullOverride?.address ?? underlyingInfo.assetAddress)
      : underlyingInfo.assetAddress;
    if (!assets.includes(underlying)) {
      console.warn(
        `Underlying asset ${underlying} not in whitelisted assets, skipping market ${market}`,
      );
      return;
    }
    const [underlyingUsdPrice, expiry] = await Promise.all([
      getUsdExchangeRate(ctx, underlying),
      await marketContract.expiry(),
    ]);

    const marketInfo = new PendleMarketInfo({
      id: market,
      SY: SY,
      PT: PT,
      LP: market,
      name: name,
      expiry: expiry,
      underlying: underlying,
      decimals: decimals,
      impliedRate: BigDecimal(0), // initial rate set to 0
      ptToUnderlyingRate: BigDecimal(0), // initial rate set to 0
      lpToUnderlyingRate: BigDecimal(0), // initial rate set to 0
      underlyingUsdPrice: underlyingUsdPrice,
    });
    await ctx.store.upsert(marketInfo);

    marketTemplate.bind(
      {
        address: market,
        startBlock: ctx.blockNumber,
      },
      ctx,
    );
    ptTemplate.bind(
      {
        address: PT,
        startBlock: ctx.blockNumber,
      },
      ctx,
    );
    ctx.eventLogger.emit("new_market", {
      market: market,
      PT: PT,
      name: name,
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
