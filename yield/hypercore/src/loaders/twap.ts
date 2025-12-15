/**
 * TWAP history loader functions
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./apiClient.js";
import { TWAP, OrderSide, TwapStatus } from "../coreTypes/index.js";
import { EthContext } from "@sentio/sdk/eth";
import { LogLevel } from "@sentio/sdk";

/**
 * Raw API response interface for TWAP history
 */
interface TWAPApiResponse {
  time: number;
  state: {
    coin: string;
    user: string;
    side: string;
    sz: string;
    executedSz: string;
    executedNtl: string;
    minutes: number;
    reduceOnly: boolean;
    randomize: boolean;
    timestamp: number;
  };
  status: {
    status: string;
  };
  twapId?: number | null;
}

/**
 * Fetch TWAP history JSON data from the Hyperliquid API
 */
export async function getTwapHistoryJson(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<TWAPApiResponse[]> {
  return await HyperliquidApiClient.loadData<TWAPApiResponse>(
    ctx,
    "twapHistory",
    address,
    {},
    options,
  );
}

/**
 * Parse raw API response to TWAP type
 */
function parseTwap(ctx: EthContext, twap: TWAPApiResponse): TWAP | null {
  try {
    // Validate required OrderSide
    if (!twap.state?.side) {
      console.warn(`Missing order side in TWAP ${JSON.stringify(twap)}`);
      ctx.eventLogger.emit("loader_warning", {
        loader: "twapHistory",
        message: `Missing order side in TWAP ${JSON.stringify(twap)}`,
        severity: LogLevel.WARNING,
      });
      return null;
    }

    const side = twap.state.side.toLowerCase();
    if (side !== "b" && side !== "a") {
      console.warn(
        `Invalid order side: ${twap.state.side} (normalized: ${side}) in TWAP ${JSON.stringify(twap)}`,
      );
      ctx.eventLogger.emit("loader_warning", {
        loader: "twapHistory",
        message: `Invalid order side: ${twap.state.side} (normalized: ${side}) in TWAP ${JSON.stringify(twap)}`,
        severity: LogLevel.WARNING,
      });
      return null;
    }

    // Map status string to TwapStatus enum
    let status: TwapStatus;
    switch (twap.status.status) {
      case "finished":
        status = TwapStatus.FINISHED;
        break;
      case "activated":
        status = TwapStatus.ACTIVATED;
        break;
      case "terminated":
        status = TwapStatus.TERMINATED;
        break;
      case "error":
        status = TwapStatus.ERROR;
        break;
      default:
        console.warn(`Invalid TWAP status: ${twap.status.status}`);
        ctx.eventLogger.emit("loader_warning", {
          loader: "twapHistory",
          message: `Invalid TWAP status: ${twap.status.status}`,
          severity: LogLevel.WARNING,
        });
        return null;
    }

    return {
      name: "TWAP",
      // time: Number(twap.time) * 1000,
      time: Number(twap.state.timestamp),
      coin: twap.state.coin,
      user: twap.state.user,
      side: side as OrderSide,
      sz: Number(twap.state.sz),
      executedSz: Number(twap.state.executedSz),
      executedNtl: Number(twap.state.executedNtl),
      minutes: Number(twap.state.minutes),
      reduceOnly: Boolean(twap.state.reduceOnly),
      randomize: Boolean(twap.state.randomize),
      timestamp: Number(twap.state.timestamp),
      status: status,
      twapId: twap.twapId ? Number(twap.twapId) : null,
    };
  } catch (error) {
    console.error("Error parsing TWAP:", error, twap);
    ctx.eventLogger.emit("loader_error", {
      loader: "twapHistory",
      message: `Error parsing TWAP: ${error}`,
      twap: JSON.stringify(twap),
      severity: LogLevel.ERROR,
    });
    return null;
  }
}

/**
 * Break down a TWAP into 30-minute components if duration exceeds 15 minutes
 */
function breakDownTwap(ctx: EthContext, twap: TWAP, endTime: number): TWAP[] {
  // Only break down for finished, terminated, and error status
  if (
    ![TwapStatus.FINISHED, TwapStatus.TERMINATED, TwapStatus.ERROR].includes(
      twap.status,
    )
  ) {
    return [twap];
  }

  // Only break down if duration exceeds 15 minutes
  if (twap.minutes <= 15) {
    return [twap];
  }

  const components: TWAP[] = [];
  const startTime = twap.timestamp;
  if (endTime < startTime) {
    ctx.eventLogger.emit("loader_warning", {
      loader: "twapHistory",
      message: `endTime (${endTime}) is less than startTime (${startTime}). Returning original TWAP unchanged.`,
      severity: LogLevel.WARNING,
    });
    return [twap];
  }
  const totalDurationMs = endTime - startTime;
  const componentDurationMs = 30 * 60 * 1000; // 30 minutes in milliseconds
  const numComponents = Math.ceil(totalDurationMs / componentDurationMs);

  if (numComponents === 0) {
    ctx.eventLogger.emit("loader_warning", {
      loader: "twapHistory",
      message: `numComponents cannot be zero, check duration calculation.`,
      severity: LogLevel.WARNING,
    });
    throw new Error(
      "numComponents cannot be zero, check duration calculation.",
    );
  }

  // Calculate executed amounts per component proportionally
  const executedSzPerComponent = twap.executedSz / numComponents;
  const executedNtlPerComponent = twap.executedNtl / numComponents;

  for (let i = 0; i < numComponents; i++) {
    const componentStartTime = startTime + i * componentDurationMs;
    const componentEndTime = Math.min(
      startTime + (i + 1) * componentDurationMs,
      endTime,
    );
    const actualDurationMs = componentEndTime - componentStartTime;
    const actualDurationMinutes = actualDurationMs / (60 * 1000);

    // Adjust executed amounts for the final component if it's shorter
    let componentExecutedSz = executedSzPerComponent;
    let componentExecutedNtl = executedNtlPerComponent;

    if (i === numComponents - 1) {
      // Last component gets any remaining amounts due to rounding
      componentExecutedSz =
        twap.executedSz - executedSzPerComponent * (numComponents - 1);
      componentExecutedNtl =
        twap.executedNtl - executedNtlPerComponent * (numComponents - 1);
    }

    components.push({
      ...twap,
      time: componentStartTime,
      timestamp: componentStartTime,
      minutes: actualDurationMinutes,
      executedSz: componentExecutedSz,
      executedNtl: componentExecutedNtl,
    });
  }

  return components;
}

/**
 * Fetch TWAP history and parse to TypeScript types
 */
export async function getTwapHistory(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<TWAP[]> {
  const rawTwaps = await getTwapHistoryJson(ctx, address, options);

  if (!rawTwaps || rawTwaps.length === 0) {
    console.warn(`No TWAP history found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "twapHistory",
      address: address,
      message: "No TWAP history found",
      severity: LogLevel.WARNING,
    });
    return [];
  }

  const allTwaps: TWAP[] = [];

  for (const rawTwap of rawTwaps) {
    const parsed = parseTwap(ctx, rawTwap);
    if (parsed) {
      // Break down TWAP into components if needed
      // Convert outer time from seconds to milliseconds to match state.timestamp
      const endTime = Number(rawTwap.time) * 1000;
      const components = breakDownTwap(ctx, parsed, endTime);
      allTwaps.push(...components);
    }
  }

  console.log(`Parsed ${allTwaps.length} TWAP records for address ${address}`);
  return allTwaps;
}
