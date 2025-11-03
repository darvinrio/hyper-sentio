/**
 * User funding loader functions
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./apiClient.js";
import { UserFunding } from "../coreTypes/index.js";
import { EthContext } from "@sentio/sdk/eth";
import { LogLevel } from "@sentio/sdk";

/**
 * Raw API response interface for user funding
 */
interface UserFundingApiResponse {
  time: number;
  hash: string;
  delta: {
    type: string;
    coin: string;
    usdc: number;
    szi: number;
    fundingRate: number;
    nSamples?: number | null;
  };
}

/**
 * Fetch user funding JSON data from the Hyperliquid API
 */
export async function getUserFundingJson(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<UserFundingApiResponse[]> {
  return await HyperliquidApiClient.loadData<UserFundingApiResponse>(
    ctx,
    "userFunding",
    address,
    {},
    options,
  );
}

/**
 * Parse raw API response to UserFunding type
 */
function parseUserFunding(
  ctx: EthContext,
  funding: UserFundingApiResponse,
): UserFunding | null {
  try {
    const delta = funding.delta;

    if (!delta) {
      console.warn("Missing delta in funding response");
      ctx.eventLogger.emit("loader_warning", {
        loader: "userFunding",
        message: "Missing delta in funding response",
        severity: LogLevel.WARNING,
      });
      return null;
    }

    return {
      name: "UserFunding",
      time: Number(funding.time),
      hash: funding.hash,
      deltaType: delta.type,
      coin: delta.coin,
      usdc: Number(delta.usdc),
      szi: Number(delta.szi),
      fundingRate: Number(delta.fundingRate),
      nSamples: delta.nSamples ? Number(delta.nSamples) : null,
    };
  } catch (error) {
    console.error("Error parsing UserFunding:", error, funding);
    ctx.eventLogger.emit("loader_error", {
      loader: "userFunding",
      message: `Error parsing UserFunding: ${error}`,
      funding: JSON.stringify(funding),
      severity: LogLevel.ERROR,
    });
    return null;
  }
}

/**
 * Fetch user funding and parse to TypeScript types
 */
export async function getUserFunding(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<UserFunding[]> {
  const rawFunding = await getUserFundingJson(ctx, address, options);

  if (!rawFunding || rawFunding.length === 0) {
    console.warn(`No user funding found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "userFunding",
      address: address,
      message: "No user funding found",
      severity: LogLevel.WARNING,
    });
    return [];
  }

  const parsedFunding: UserFunding[] = [];

  for (const funding of rawFunding) {
    const parsed = parseUserFunding(ctx, funding);
    if (parsed) {
      parsedFunding.push(parsed);
    }
  }

  console.log(
    `Parsed ${parsedFunding.length} user funding records for address ${address}`,
  );
  return parsedFunding;
}
