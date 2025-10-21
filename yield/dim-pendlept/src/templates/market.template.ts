import { checksumAddress } from "viem";
import { PendleMarketV3ProcessorTemplate } from "../types/eth/pendlemarketv3.js";
import {
  PendleMarketInfo,
  PositionState,
  PositionType,
} from "../schema/schema.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { configs } from "../config.js";
import { deploymentID } from "../deployment.js";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);
const whitelistedAddresses = config.whitelistedAddresses;

const transferFilters = whitelistedAddresses?.flatMap((addr) => [
  ERC20Processor.filters.Transfer(null, addr),
  ERC20Processor.filters.Transfer(addr, null),
]);

// Tracking Market Rate Updates
export const marketTemplate = new PendleMarketV3ProcessorTemplate()
  .onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    const balances = await ctx.store.list(PositionState);
    const token = checksumAddress(ctx.address as `0x${string}`);
    const newStates = [];

    if (whitelistedAddresses?.includes(from)) {
      const id = `${from}_${PositionType.PT}_${token}`;
      const currentBalance = balances.find((b) => b.id === `id`)?.balance || 0n;
      const newBalance = currentBalance - value;
      const newFromState = new PositionState({
        id: id,
        address: from,
        token: token,
        type: PositionType.PT,
        updatedAt: BigInt(ctx.timestamp.getTime()),
        balance: newBalance,
      });
      newStates.push(newFromState);
    }
    if (whitelistedAddresses?.includes(to)) {
      const id = `${to}_${PositionType.PT}_${token}`;
      const currentBalance = balances.find((b) => b.id === id)?.balance || 0n;
      const newBalance = currentBalance + value;
      const newToState = new PositionState({
        id: id,
        address: to,
        token: token,
        type: PositionType.PT,
        updatedAt: BigInt(ctx.timestamp.getTime()),
        balance: newBalance,
      });
      newStates.push(newToState);
    }
  }, transferFilters)
  .onEventUpdateImpliedRate(async (event, ctx) => {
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
    const underlyingUsdPrice = await getUsdExchangeRate(ctx, underlying);

    const storeMarketInfo = new PendleMarketInfo({
      id: marketAddress,
      expiry: expiry,
      pt: marketInfo.pt,
      underlying: underlying,
      impliedRate: impliedRate, // initial rate set to 0
      underlyingUsdPrice: underlyingUsdPrice,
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
  });
