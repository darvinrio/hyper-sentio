/**
 * User fills loader functions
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
 * Fetch user fills JSON data from the Hyperliquid API
 */
export async function getUserFillsJson(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions & { aggregateByTime?: boolean } = {},
): Promise<UserFillApiResponse[]> {
  const { aggregateByTime = true, ...apiOptions } = options;

  return await HyperliquidApiClient.loadData<UserFillApiResponse>(
    ctx,
    "userFills",
    address,
    { aggregateByTime },
    apiOptions,
  );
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
        loader: "userFills",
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
        loader: "userFills",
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
      loader: "userFills",
      message: `Error parsing UserFill: ${error}`,
      fill: JSON.stringify(fill),
      severity: LogLevel.ERROR,
    });
    return null;
  }
}

/**
 * Fetch user fills and parse to TypeScript types
 */
export async function getUserFills(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions & { aggregateByTime?: boolean } = {},
): Promise<UserFill[]> {
  const rawFills = await getUserFillsJson(ctx, address, options);

  if (!rawFills || rawFills.length === 0) {
    console.warn(`No user fills found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "userFills",
      address: address,
      message: "No user fills found",
      severity: LogLevel.WARNING,
    });
    return [];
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
