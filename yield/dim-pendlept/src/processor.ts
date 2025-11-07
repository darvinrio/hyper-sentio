import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getPendleMarketV3ContractOnContext } from "./types/eth/pendlemarketv3.js";
import { CommonDeployProcessor } from "./types/eth/commondeploy.js";
import { getSYContractOnContext } from "./types/eth/sy.js";
import { PendleMarketInfo, PositionState } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import {
  marketTemplate,
  logOneAddress as logMarketPosition,
  logMarketInfo,
  getPendleLpRate,
} from "./templates/market.template.js";
import {
  ptTemplate,
  logOneAddress as logPTPosition,
  logPTInfo,
} from "./templates/pt.template.js";
import { isNullAddress } from "@sentio/sdk/eth";
import { getPTContractOnContext } from "./types/eth/pt.js";
import {
  getPendleAprInternal,
  getPendlePtApy,
} from "@swell-network/swentio-utils/dist/pendle/utils.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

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
    const [underlyingInfo, ptName] = await Promise.all([
      syContract.assetInfo(),
      ptContract.symbol(),
    ]);
    const name = ptName.replace("PT-", "").replaceAll("-", "_");
    const underlying = isNullAddress(underlyingInfo.assetAddress)
      ? (config.nullOverride?.address ?? underlyingInfo.assetAddress)
      : underlyingInfo.assetAddress;
    if (!assets.includes(underlying)) {
      console.warn(
        `Underlying asset ${underlying} not in whitelisted assets, skipping market ${market}`,
      );
      return;
    }

    const [underlyingUsdPrice, expiry, syDecimals, ptDecimals] =
      await Promise.all([
        getUsdExchangeRate(ctx, underlying),
        await marketContract.expiry(),
        syContract.decimals(),
        ptContract.decimals(),
        // marketContract.decimals(),
      ]);

    const overrideLpDecimals =
      ptDecimals != syDecimals
        ? 18n - (syDecimals - ptDecimals) / 2n
        : syDecimals;

    // const minApiTimestamp = BigInt(ctx.timestamp.getTime() / 1000); // + 24n * 60n * 60n;
    const [poolAprs, minApiTimestamp] = await getPendleAprInternal(
      ctx,
      market,
      undefined,
      "Deployment",
    );
    const ptApy = await getPendlePtApy(ctx, market, expiry);
    const { id, baseApy, impliedApy, maxApy, underlyingApy } = poolAprs;

    const marketInfo = new PendleMarketInfo({
      id: market,
      SY: SY,
      PT: PT,
      LP: market,
      name: name,
      expiry: expiry,
      underlying: underlying,
      syDecimals: syDecimals,
      ptDecimals: ptDecimals,
      lpDecimals: overrideLpDecimals,
      underlyingDecimals: underlyingInfo.assetDecimals,
      impliedRate: BigDecimal(0), // initial rate set to 0
      ptSupply: BigDecimal(0), // initial supply set to 0
      lpSupply: BigDecimal(0), // initial supply set to 0
      ptToUnderlyingRate: BigDecimal(0), // initial rate set to 0
      lpToUnderlyingRate: BigDecimal(0), // initial rate set to 0
      underlyingUsdPrice: underlyingUsdPrice,
      updatedAt: BigInt(ctx.timestamp.getTime() / 1000),
      minApiTimestamp: minApiTimestamp,
      impliedApy: impliedApy,
      baseApy: baseApy,
      maxApy: maxApy,
      underlyingApy: underlyingApy,
      ptApy: ptApy,
    });
    logMarketInfo(ctx, marketInfo, "MarketDeployment");
    logPTInfo(ctx, marketInfo, "MarketDeployment");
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
  .onTimeInterval(
    async (_, ctx) => {
      const markets = await ctx.store.list(PendleMarketInfo);
      const positions = await ctx.store.list(PositionState);
      const underlyingPricesMap = new Map<string, BigDecimal>();

      await Promise.all(
        config.whitelistedAssets.map(async (asset) => {
          const price = await getUsdExchangeRate(ctx, asset.address);
          underlyingPricesMap.set(asset.address, price);
        }),
      );

      // Update market prices
      const newMarkets = await Promise.all(
        markets.map(async (market) => {
          const [poolAprs, minApiTimestamp] = await getPendleAprInternal(
            ctx,
            market.LP,
            market.minApiTimestamp,
            "TimeInterval",
          );
          const [lpSupply, _] = await getPendleLpRate(
            ctx,
            market,
            market.ptToUnderlyingRate.toNumber(),
          );
          const ptApy = await getPendlePtApy(ctx, market.LP, market.expiry);
          const ptSupply = (
            await getERC20ContractOnContext(ctx, market.PT).totalSupply()
          ).scaleDown(market.ptDecimals);

          const { id, baseApy, impliedApy, maxApy, underlyingApy } = poolAprs;
          const newMarketInfo = new PendleMarketInfo({
            id: market.id as string,
            SY: market.SY,
            PT: market.PT,
            LP: market.LP,
            name: market.name,
            expiry: market.expiry,
            underlying: market.underlying,
            syDecimals: market.syDecimals,
            ptDecimals: market.ptDecimals,
            lpDecimals: market.lpDecimals,
            underlyingDecimals: market.underlyingDecimals,
            impliedRate: market.impliedRate,
            lpSupply: lpSupply,
            ptSupply: ptSupply,
            ptToUnderlyingRate: market.ptToUnderlyingRate,
            lpToUnderlyingRate: market.lpToUnderlyingRate,
            underlyingUsdPrice:
              underlyingPricesMap.get(market.underlying) || BigDecimal(0),
            updatedAt: BigInt(ctx.timestamp.getTime() / 1000),
            minApiTimestamp: market.minApiTimestamp,
            impliedApy: impliedApy,
            baseApy: baseApy,
            maxApy: maxApy,
            underlyingApy: underlyingApy,
            ptApy: ptApy,
          });
          logMarketInfo(ctx, newMarketInfo, "TimeInterval");
          logPTInfo(ctx, newMarketInfo, "TimeInterval");
          return newMarketInfo;
        }),
      );

      await ctx.store.upsert(newMarkets);

      // Batch positions by market and process them
      const marketPositionsMap = new Map<string, PositionState[]>();
      const ptPositionsMap = new Map<string, PositionState[]>();

      // Group positions by their respective markets
      for (const position of positions) {
        // Find the market this position belongs to
        const market = markets.find(
          (m) => m.LP === position.token || m.PT === position.token,
        );

        if (!market) {
          console.warn(
            `No market found for position token ${position.token}, skipping.`,
          );
          continue;
        }

        if (position.token === market.LP) {
          // LP position
          if (!marketPositionsMap.has(market.id as string)) {
            marketPositionsMap.set(market.id as string, []);
          }
          marketPositionsMap.get(market.id as string)!.push(position);
        } else if (position.token === market.PT) {
          // PT position
          if (!ptPositionsMap.has(market.id as string)) {
            ptPositionsMap.set(market.id as string, []);
          }
          ptPositionsMap.get(market.id as string)!.push(position);
        }
      }

      // Process LP positions for each market
      for (const [marketId, lpPositions] of marketPositionsMap) {
        const market = newMarkets.find((m) => m.id === marketId);
        if (!market) continue;

        for (const position of lpPositions) {
          logMarketPosition(ctx, position, market, "TimeInterval");
        }
      }

      // Process PT positions for each market
      for (const [marketId, ptPositions] of ptPositionsMap) {
        const market = newMarkets.find((m) => m.id === marketId);
        if (!market) continue;

        for (const position of ptPositions) {
          logPTPosition(ctx, position, market, "TimeInterval");
        }
      }
    },
    4 * 60,
    4 * 60,
  ); // every 4 hours
