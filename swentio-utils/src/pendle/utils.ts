import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { PendleConfig } from "./types.js";
import { MarketDataPoint } from "../schema/schema.js";
import { getPendleMarketV3ContractOnContext } from "../types/eth/pendlemarketv3.js";
import {
  formatUnixTimestamp,
  getStartOfHourTimestamp,
} from "../shared/utils.js";

const oneHour = 60n * 60n * 1000n; // in milliseconds

export async function getPTRate(
  ctx: EthContext,
  market: string,
): Promise<BigDecimal> {
  const marketContract = getPendleMarketV3ContractOnContext(ctx, market);

  // Fetch the lastLnImpliedRate from the storage
  const { lastLnImpliedRate } = await marketContract._storage();

  // Fetch the expiry timestamp
  const expiryTimestamp = await marketContract.expiry();

  // Get the current timestamp
  const currentTimestamp = ctx.timestamp.getTime() / 1000;

  if (expiryTimestamp < currentTimestamp) {
    return BigDecimal(1);
  }
  // Calculate time to expiry as a bigint
  const timeToExpiry =
    BigInt(expiryTimestamp) - BigInt(Math.floor(currentTimestamp));

  // Calculate the exponential factor
  const lastLnImpliedRateBD = lastLnImpliedRate.scaleDown(18);
  const timeToExpiryInYears = Number(timeToExpiry) / (365 * 86400);
  const rt = Math.exp(lastLnImpliedRateBD.toNumber() * timeToExpiryInYears);

  // Calculate the PT to underlying asset ratio
  const ptToUnderlying = 1 / rt;
  // console.log("ptToUnderlying", ptToUnderlying.toString());
  return BigDecimal(ptToUnderlying);
}

export async function getPendlePtApy(
  ctx: EthContext,
  market: string,
  expiry?: bigint,
): Promise<BigDecimal> {
  const marketContract = getPendleMarketV3ContractOnContext(ctx, market);
  const timestamp = BigInt(Math.floor(ctx.timestamp.getTime() / 1000));

  if (!expiry) {
    expiry = await marketContract.expiry();
  }

  // Fetch the lastLnImpliedRate from the storage
  const { lastLnImpliedRate } = await marketContract._storage();
  const lastLnImpliedRateBD = lastLnImpliedRate.scaleDown(18);
  // const apy = Math.exp(lastLnImpliedRateBD.toNumber()) - 1;
  const apy =
    timestamp < expiry ? Math.exp(lastLnImpliedRateBD.toNumber()) - 1 : 0;

  return BigDecimal(apy);
}

export async function getYTPrice(
  ctx: EthContext,
  pendleConfig: PendleConfig,
): Promise<BigDecimal> {
  //Not sure if I need to add expiry check (i think the yield goes to PT directly after expiry)
  const ptPrice = await getPTRate(ctx, pendleConfig.LP);
  return BigDecimal(1).minus(ptPrice);
}

export async function getPendleApr(
  ctx: EthContext,
  pendleConfig: PendleConfig,
  triggerEvent: string,
): Promise<MarketDataPoint> {
  const [marketDataPoint, _] = await getPendleAprInternal(
    ctx,
    pendleConfig.LP,
    pendleConfig.minApiTimestamp,
    triggerEvent,
  );
  return marketDataPoint;
}

export async function getPendleAprInternal(
  ctx: EthContext,
  market: string,
  minApiTimestamp: bigint | undefined,
  // PendleConfig,
  triggerEvent: string,
): Promise<[MarketDataPoint, bigint]> {
  const currentTimestamp = BigInt(ctx.timestamp.getTime());
  // const market = pendleConfig.LP;
  const contextHour = currentTimestamp / oneHour;
  const id = `${market}_${contextHour.toString()}`;
  if (minApiTimestamp && currentTimestamp / 1000n < minApiTimestamp) {
    return [
      new MarketDataPoint({
        id: id,
        market: market,
        hour: contextHour,
        maxApy: 0.0,
        baseApy: 0.0,
        underlyingApy: 0.0,
        impliedApy: 0.0,
        tvl: 0.0,
      }),
      minApiTimestamp,
    ];
  }

  const lastData = await ctx.store.get(MarketDataPoint, id);
  if (lastData) {
    return [lastData, minApiTimestamp!];
  }

  const currentHour = BigInt(Date.now()) / oneHour;
  const [historicalData, timestamp_start] = await getHistoricalMarketData(
    ctx,
    ctx.chainId,
    market,
    (contextHour - 24n) * 3600n, // lets pull data from a day or two before
    (currentHour + 24n) * 3600n,
  );
  const timestampStart = BigInt(timestamp_start);
  await ctx.store.upsert(historicalData);
  const contextData = historicalData.find(
    (point) => point.hour === contextHour,
  );
  if (!contextData) {
    // Try to find data from exactly the previous hour (contextHour - 1)
    const previousHour = contextHour - 1n;
    const previousHourData = historicalData.find(
      (point) => point.hour === previousHour,
    );

    if (previousHourData) {
      // Emit a warning that we're using previous hour data
      ctx.eventLogger.emit("pendle_apr_using_previous_data", {
        market: market,
        triggerEvent: triggerEvent,
        contextHour: contextHour.toString(),
        usedHour: previousHourData.hour.toString(),
        timeDifference: (contextHour - previousHourData.hour).toString(),
      });

      // Return previous hour data with updated id and hour to match context
      return [
        new MarketDataPoint({
          id: id,
          market: market,
          hour: contextHour,
          maxApy: previousHourData.maxApy,
          baseApy: previousHourData.baseApy,
          underlyingApy: previousHourData.underlyingApy,
          impliedApy: previousHourData.impliedApy,
          tvl: previousHourData.tvl,
        }),
        timestampStart,
      ];
    }

    // If previous hour data not available, fall back to error logging
    const hours = historicalData.map((p) => p.hour);
    const minHour =
      hours.length > 0 ? hours.reduce((a, b) => (a < b ? a : b)) : null;
    const maxHour =
      hours.length > 0 ? hours.reduce((a, b) => (a > b ? a : b)) : null;
    ctx.eventLogger.emit("pendle_apr_missing_data", {
      market: market,
      triggerEvent: triggerEvent,
      contextHour: contextHour.toString(),
      minHour: minHour,
      maxHour: maxHour,
      historicalDataSample: JSON.stringify(historicalData.slice(1, 5)),
    });
    return [
      new MarketDataPoint({
        id: id,
        market: market,
        hour: contextHour,
        maxApy: 0.0,
        baseApy: 0.0,
        underlyingApy: 0.0,
        impliedApy: 0.0,
        tvl: 0.0,
      }),
      timestampStart,
    ];
  }
  return [contextData, timestampStart];
}

// Define an interface for the expected API response to ensure type safety.
interface HistoricalData {
  total: number;
  timestamp_start: number;
  timestamp_end: number;
  timestamp: number[];
  maxApy: string[];
  baseApy: string[];
  underlyingApy: string[];
  impliedApy: string[];
  tvl: string[];
}

/**
 * Fetches historical market data from the Pendle API.
 * @param chainId The ID of the blockchain.
 * @param address The market address.
 * @param params The query parameters for the request.
 * @returns A promise that resolves to the historical data in JSON Array format.
 */
async function getHistoricalMarketData(
  ctx: EthContext,
  chainId: EthChainId,
  address: string,
  // time_frame: "hour" | "day" | "week",
  timestamp_start: bigint, //"2025-06-12 00:00:00",
  timestamp_end: bigint, //"2025-07-17 00:00:00",
): Promise<[MarketDataPoint[], number]> {
  console.log("fetching pendle data from api");
  // Construct the base URL for the endpoint.
  const baseUrl = `https://api-v2.pendle.finance/core/v1/${chainId}/markets/${address}/historical-data`;

  // Create a URL object and append the search parameters.
  // URLSearchParams automatically handles URL encoding of special characters[7].
  const url = new URL(baseUrl);
  const queryParams = {
    time_frame: "hour",
    timestamp_start: formatUnixTimestamp(
      getStartOfHourTimestamp(timestamp_start),
    ),
    timestamp_end: formatUnixTimestamp(getStartOfHourTimestamp(timestamp_end)),
  };
  url.search = new URLSearchParams(queryParams).toString();

  console.log(`Fetching data from: ${url}`);

  // Set up the request headers.
  const headers = {
    accept: "application/json",
  };

  // Make the GET request using the fetch API.
  const response = await fetch(url.toString(), {
    method: "GET",
    headers: headers,
  });

  // Check if the request was successful.
  if (!response.ok) {
    ctx.eventLogger.emit("pendle_apr_api_error", {
      severity: LogLevel.ERROR,
      market: address,
      status: response.status,
      statusText: response.statusText,
    });
    return [[], Number.MAX_SAFE_INTEGER];
  }

  // Parse the JSON response and cast it to our interface.
  const historicalData: HistoricalData = await response.json();

  const mappedData: MarketDataPoint[] = historicalData.timestamp.map(
    (ts, index) => {
      const hour = (BigInt(ts) * 1000n) / oneHour;
      return new MarketDataPoint({
        id: `${address}_${hour.toString()}`,
        market: address,
        hour: hour,
        maxApy: parseFloat(historicalData.maxApy[index]),
        baseApy: parseFloat(historicalData.baseApy[index]),
        underlyingApy: parseFloat(historicalData.underlyingApy[index]),
        impliedApy: parseFloat(historicalData.impliedApy[index]),
        tvl: parseFloat(historicalData.tvl[index]),
      });
    },
  );

  return [mappedData, historicalData.timestamp_start];
}
