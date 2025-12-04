import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { HLCandleDataPoint } from "../schema/schema.js";
import * as hl from "@nktkas/hyperliquid";

const hlInfoClient = new hl.InfoClient({
  transport: new hl.HttpTransport(),
});

const oneHour = 60n * 60n * 1000n; // in milliseconds

export async function getHyperliquidPrice(
  ctx: EthContext,
  symbol: string,
): Promise<BigDecimal> {
  const currentTimestamp = BigInt(ctx.timestamp.getTime());
  const contextHour = currentTimestamp / oneHour;
  const id = `${symbol}_${contextHour.toString()}`;

  const lastData = await ctx.store.get(HLCandleDataPoint, id);
  if (lastData) {
    return BigDecimal(lastData.close);
  }

  // Fetch historical data if not in store
  // Fetch last 24 hours to populate store
  const endTime = Date.now();
  const startTime = ctx.timestamp.getTime();

  const candles = await hlInfoClient.candleSnapshot({
    coin: symbol,
    interval: "1h",
    startTime: startTime,
    endTime: endTime,
  });

  const points: HLCandleDataPoint[] = [];
  for (const candle of candles) {
    const ts = candle.t;
    const open = candle.o;
    const high = candle.h;
    const low = candle.l;
    const close = candle.c;

    const hour = BigInt(ts) / oneHour;
    const pointId = `${symbol}_${hour.toString()}`;

    ctx.eventLogger.emit("HyperliquidCandle", {
      id: pointId,
      hour: hour,
      timestamp: BigInt(ts),
      open: parseFloat(open),
      high: parseFloat(high),
      low: parseFloat(low),
      close: parseFloat(close),
      interval: "1h",
      symbol: symbol,
    });

    points.push(
      new HLCandleDataPoint({
        id: pointId,
        hour: hour,
        timestamp: BigInt(ts),
        open: parseFloat(open),
        high: parseFloat(high),
        low: parseFloat(low),
        close: parseFloat(close),
        interval: "1h",
        symbol: symbol,
      }),
    );
  }

  if (points.length > 0) {
    await ctx.store.upsert(points);
  }

  // Try to find the specific hour again
  const contextData = points.find((p) => p.hour === contextHour);
  if (contextData) {
    return BigDecimal(contextData.close);
  }

  // If exact hour missing, maybe return the latest available?
  // Or throw error?
  // For now, let's return the latest one if available.
  if (points.length > 0) {
    // Sort by hour desc
    points.sort((a, b) => Number(b.hour - a.hour));
    return BigDecimal(points[0].close);
  }

  throw new Error(`No price data found for ${symbol} at ${contextHour}`);
}
