/**
 * TWAP history loader functions
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./api-client.js";
import { TWAP, OrderSide, TwapStatus } from "../core_types/index.js";
import { EthContext } from "@sentio/sdk/eth";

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
  address: string,
  options: ApiRequestOptions = {},
): Promise<TWAPApiResponse[]> {
  return await HyperliquidApiClient.loadData<TWAPApiResponse>(
    "twapHistory",
    address,
    {},
    options,
  );
}

/**
 * Parse raw API response to TWAP type
 */
function parseTwap(twap: TWAPApiResponse): TWAP | null {
  try {
    // Validate required OrderSide
    if (!twap.state?.side) {
      console.warn(`Missing order side in TWAP ${JSON.stringify(twap)}`);
      return null;
    }

    const side = twap.state.side.toLowerCase();
    if (side !== "b" && side !== "a") {
      console.warn(
        `Invalid order side: ${twap.state.side} (normalized: ${side}) in TWAP ${JSON.stringify(twap)}`,
      );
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
    return null;
  }
}

/**
 * Fetch TWAP history and parse to TypeScript types
 */
export async function getTwapHistory(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<TWAP[]> {
  const rawTwaps = await getTwapHistoryJson(address, options);

  if (!rawTwaps || rawTwaps.length === 0) {
    console.warn(`No TWAP history found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "twapHistory",
      address: address,
      message: "No TWAP history found",
    });
    return [];
  }

  const parsedTwaps: TWAP[] = [];

  for (const twap of rawTwaps) {
    const parsed = parseTwap(twap);
    if (parsed) {
      parsedTwaps.push(parsed);
    }
  }

  console.log(
    `Parsed ${parsedTwaps.length} TWAP records for address ${address}`,
  );
  return parsedTwaps;
}
