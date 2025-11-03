/**
 * Portfolio loader functions
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./apiClient.js";
import {
  PortfolioSnapshot,
  PerpPortfolioSnapshot,
} from "../coreTypes/index.js";
import { EthContext } from "@sentio/sdk/eth";

/**
 * Raw API response interface for portfolio data
 */
interface PortfolioTimeSeriesData {
  accountValueHistory: [number, string][];
  pnlHistory: [number, string][];
  vlm: string;
}

interface PortfolioApiResponse {
  day?: PortfolioTimeSeriesData;
  week?: PortfolioTimeSeriesData;
  month?: PortfolioTimeSeriesData;
  allTime?: PortfolioTimeSeriesData;
  perpDay?: PortfolioTimeSeriesData;
  perpWeek?: PortfolioTimeSeriesData;
  perpMonth?: PortfolioTimeSeriesData;
  perpAllTime?: PortfolioTimeSeriesData;
}

/**
 * Fetch portfolio JSON data from the Hyperliquid API
 */
export async function getPortfolioJson(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<PortfolioApiResponse> {
  const response = await HyperliquidApiClient.loadData<
    [string, PortfolioTimeSeriesData]
  >(ctx, "portfolio", address, {}, options);

  // Convert array response to object
  const portfolioData: PortfolioApiResponse = {};

  for (const item of response) {
    const [timeframe, data] = item;
    (portfolioData as any)[timeframe] = data;
  }

  return portfolioData;
}

/**
 * Stitch together portfolio snapshots from multiple timeframes
 */
function stitchPortfolioSnapshots(
  timeSeriesData: { [key: string]: PortfolioTimeSeriesData },
  timeframes: string[],
): PortfolioSnapshot[] {
  const snapshotMap = new Map<
    number,
    { accountValue?: number; pnl?: number }
  >();

  // Collect all data points from all timeframes
  for (const timeframe of timeframes) {
    const data = timeSeriesData[timeframe];
    if (!data) continue;

    // Process account value history
    if (data.accountValueHistory) {
      for (const [timestamp, value] of data.accountValueHistory) {
        if (!snapshotMap.has(timestamp)) {
          snapshotMap.set(timestamp, {});
        }
        snapshotMap.get(timestamp)!.accountValue = Number(value);
      }
    }

    // Process PnL history
    if (data.pnlHistory) {
      for (const [timestamp, value] of data.pnlHistory) {
        if (!snapshotMap.has(timestamp)) {
          snapshotMap.set(timestamp, {});
        }
        snapshotMap.get(timestamp)!.pnl = Number(value);
      }
    }
  }

  // Convert to array of PortfolioSnapshot objects
  const snapshots: PortfolioSnapshot[] = [];

  for (const [timestamp, data] of snapshotMap.entries()) {
    // Only include snapshots that have both accountValue and pnl
    if (data.accountValue !== undefined && data.pnl !== undefined) {
      snapshots.push({
        name: "PortfolioSnapshot",
        time: timestamp,
        accountValue: data.accountValue,
        pnl: data.pnl,
      });
    }
  }

  // Sort by timestamp
  snapshots.sort((a, b) => a.time - b.time);

  return snapshots;
}

/**
 * Fetch portfolio data and parse to TypeScript types
 */
export async function getPortfolio(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<PortfolioSnapshot[]> {
  const rawPortfolio = await getPortfolioJson(ctx, address, options);

  if (!rawPortfolio) {
    console.warn(`No portfolio data found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "portfolio",
      address: address,
      message: "No portfolio data found",
    });
    return [];
  }

  // Stitch together spot portfolio data
  const spotSnapshots = stitchPortfolioSnapshots(rawPortfolio as any, [
    "day",
    "week",
    "month",
    "allTime",
  ]);

  console.log(
    `Parsed ${spotSnapshots.length} portfolio snapshots for address ${address}`,
  );
  return spotSnapshots;
}

/**
 * Fetch perp portfolio data and parse to TypeScript types
 */
export async function getPerpPortfolio(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<PerpPortfolioSnapshot[]> {
  const rawPortfolio = await getPortfolioJson(ctx, address, options);

  if (!rawPortfolio) {
    console.warn(`No portfolio data found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "perpPortfolio",
      address: address,
      message: "No portfolio data found",
    });
    return [];
  }

  // Stitch together perp portfolio data
  const perpSnapshotMap = new Map<
    number,
    { accountValue?: number; pnl?: number }
  >();
  const perpTimeframes = ["perpDay", "perpWeek", "perpMonth", "perpAllTime"];

  for (const timeframe of perpTimeframes) {
    const data = (rawPortfolio as any)[timeframe] as
      | PortfolioTimeSeriesData
      | undefined;
    if (!data) continue;

    // Process account value history
    if (data.accountValueHistory) {
      for (const [timestamp, value] of data.accountValueHistory) {
        if (!perpSnapshotMap.has(timestamp)) {
          perpSnapshotMap.set(timestamp, {});
        }
        perpSnapshotMap.get(timestamp)!.accountValue = Number(value);
      }
    }

    // Process PnL history
    if (data.pnlHistory) {
      for (const [timestamp, value] of data.pnlHistory) {
        if (!perpSnapshotMap.has(timestamp)) {
          perpSnapshotMap.set(timestamp, {});
        }
        perpSnapshotMap.get(timestamp)!.pnl = Number(value);
      }
    }
  }

  // Convert to array of PerpPortfolioSnapshot objects
  const perpSnapshots: PerpPortfolioSnapshot[] = [];

  for (const [timestamp, data] of perpSnapshotMap.entries()) {
    // Only include snapshots that have both accountValue and pnl
    if (data.accountValue !== undefined && data.pnl !== undefined) {
      perpSnapshots.push({
        name: "PerpPortfolioSnapshot",
        timestamp,
        accountValue: data.accountValue,
        pnl: data.pnl,
      });
    }
  }

  // Sort by timestamp
  perpSnapshots.sort((a, b) => a.timestamp - b.timestamp);

  console.log(
    `Parsed ${perpSnapshots.length} perp portfolio snapshots for address ${address}`,
  );
  return perpSnapshots;
}
