/**
 * User fills by time loader functions with pagination support
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./apiClient.js";
import { UserFill, OrderSide, OrderDirection } from "../coreTypes/index.js";
import { EthContext } from "@sentio/sdk/eth";
import { LogLevel } from "@sentio/sdk";

/**
 * Raw API response interface for user fills
 */
interface UserFillApiResponse {
  time: number;
  coin: string;
  px: number;
  sz: number;
  side: string;
  startPosition: number;
  dir: string;
  closedPnl: number;
  hash: string;
  oid?: number | null;
  crossed: boolean;
  fee: number;
  tid: number;
  feeToken: string;
  twapId?: number | null;
}

/**
 * Fetch user fills JSON data from the Hyperliquid API with pagination
 */
export async function getUserFillsByTimeJson(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions & {
    aggregateByTime?: boolean;
    startTime?: number;
  } = {},
): Promise<UserFillApiResponse[]> {
  const { aggregateByTime = true, startTime = 0, ...apiOptions } = options;

  const allFills: UserFillApiResponse[] = [];
  let currentStartTime = startTime;
  const maxIterations = 10; // Safety limit to prevent infinite loops
  let iteration = 0;

  while (iteration < maxIterations) {
    const fills = await HyperliquidApiClient.loadData<UserFillApiResponse>(
      ctx,
      "userFillsByTime",
      address,
      {
        aggregateByTime,
        startTime: currentStartTime,
      },
      apiOptions,
    );

    if (!fills || fills.length === 0) {
      break;
    }

    allFills.push(...fills);

    // Check if we've hit the backend limit
    if (allFills.length >= 10000) {
      console.warn(
        `Reached 10000 entries for address ${address}. Backend only stores the last 10000 entries.`,
      );
      ctx.eventLogger.emit("loader_warning", {
        loader: "userFillsByTime",
        address: address,
        message:
          "Reached 10000 entries limit. Backend only stores the last 10000 entries.",
        totalEntries: allFills.length,
        severity: LogLevel.WARNING,
      });
      // break;
    }

    // If we got less than 2000 entries, we've reached the end
    if (fills.length < 2000) {
      break;
    }

    // Find the maximum time in the current batch for the next pagination
    const maxTime = Math.max(...fills.map((fill) => fill.time));

    // Prevent infinite loop if maxTime doesn't increase
    if (maxTime <= currentStartTime) {
      console.warn(
        `Pagination stuck at time ${currentStartTime} for address ${address}`,
      );
      ctx.eventLogger.emit("loader_warning", {
        loader: "userFillsByTime",
        address: address,
        message: `Pagination stuck at time ${currentStartTime}`,
        severity: LogLevel.WARNING,
      });
      break;
    }
    // Set up for next iteration
    // Increment by 1 to avoid fetching the same last entry again
    currentStartTime = maxTime + 1;
    iteration++;
  }

  if (iteration >= maxIterations) {
    console.warn(
      `Reached maximum iterations (${maxIterations}) while paginating user fills for address ${address}`,
    );
    ctx.eventLogger.emit("loader_warning", {
      loader: "userFillsByTime",
      address: address,
      message: `Reached maximum iterations (${maxIterations}) while paginating user fills`,
      severity: LogLevel.WARNING,
    });
  }

  return allFills;
}

/**
 * Parse raw API response to UserFill type
 */
function parseUserFill(
  ctx: EthContext,
  fill: UserFillApiResponse,
): UserFill | null {
  try {
    // Validate required OrderSide
    const side = fill.side?.toLowerCase();
    if (side !== "b" && side !== "a") {
      console.warn(
        `Invalid order side: ${fill.side} in fill ${JSON.stringify(fill)}`,
      );
      ctx.eventLogger.emit("loader_warning", {
        loader: "userFillsByTime",
        message: `Invalid order side: ${fill.side} in fill ${JSON.stringify(fill)}`,
        severity: LogLevel.WARNING,
      });
      return null;
    }

    // Validate required OrderDirection
    const validDirections = Object.values(OrderDirection);
    if (!validDirections.includes(fill.dir as OrderDirection)) {
      console.warn(`Invalid order direction: ${fill.dir}`);
      ctx.eventLogger.emit("loader_warning", {
        loader: "userFillsByTime",
        message: `Invalid order direction: ${fill.dir}`,
        severity: LogLevel.WARNING,
      });
      return null;
    }

    return {
      name: "UserFill",
      coin: fill.coin,
      px: Number(fill.px),
      sz: Number(fill.sz),
      side: side as OrderSide,
      time: Number(fill.time),
      startPosition: Number(fill.startPosition),
      dir: fill.dir as OrderDirection,
      closedPnl: Number(fill.closedPnl),
      hash: fill.hash,
      oid: fill.oid ? Number(fill.oid) : null,
      crossed: Boolean(fill.crossed),
      fee: Number(fill.fee),
      tid: Number(fill.tid),
      feeToken: fill.feeToken,
      twapId: fill.twapId ? Number(fill.twapId) : null,
    };
  } catch (error) {
    console.error("Error parsing UserFill:", error, fill);
    ctx.eventLogger.emit("loader_error", {
      loader: "userFillsByTime",
      message: `Error parsing UserFill: ${error}`,
      fill: JSON.stringify(fill),
      severity: LogLevel.ERROR,
    });
    return null;
  }
}

/**
 * Fetch user fills by time and parse to TypeScript types
 */
export async function getUserFillsByTime(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions & {
    aggregateByTime?: boolean;
    startTime?: number;
  } = {},
): Promise<UserFill[]> {
  const rawFills = await getUserFillsByTimeJson(ctx, address, options);

  if (!rawFills || rawFills.length === 0) {
    console.warn(`No user fills found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "userFillsByTime",
      address: address,
      message: "No user fills found",
      severity: LogLevel.WARNING,
    });
    return [];
  }

  // Emit warning if we hit the 10000 entry limit
  if (rawFills.length >= 10000) {
    ctx.eventLogger.emit("loader_warning", {
      loader: "userFillsByTime",
      address: address,
      message:
        "Reached 10000 entries limit. Backend only stores the last 10000 entries.",
      totalEntries: rawFills.length,
      severity: LogLevel.WARNING,
    });
  }

  const parsedFills: UserFill[] = [];

  for (const fill of rawFills) {
    const parsed = parseUserFill(ctx, fill);
    if (parsed) {
      parsedFills.push(parsed);
    }
  }

  console.log(`Parsed ${parsedFills.length} user fills for address ${address}`);
  return parsedFills;
}
