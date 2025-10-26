/**
 * User funding loader functions
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./api-client.js";
import { UserFunding } from "../core_types/index.js";
import { EthContext } from "@sentio/sdk/eth";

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
  address: string,
  options: ApiRequestOptions = {},
): Promise<UserFundingApiResponse[]> {
  return await HyperliquidApiClient.loadData<UserFundingApiResponse>(
    "userFunding",
    address,
    {},
    options,
  );
}

/**
 * Parse raw API response to UserFunding type
 */
function parseUserFunding(funding: UserFundingApiResponse): UserFunding | null {
  try {
    const delta = funding.delta;

    if (!delta) {
      console.warn("Missing delta in funding response");
      return null;
    }

    return {
      name: "UserFunding",
      time: Number(funding.time),
      hash: funding.hash,
      delta_type: delta.type,
      coin: delta.coin,
      usdc: Number(delta.usdc),
      szi: Number(delta.szi),
      fundingRate: Number(delta.fundingRate),
      nSamples: delta.nSamples ? Number(delta.nSamples) : null,
    };
  } catch (error) {
    console.error("Error parsing UserFunding:", error, funding);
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
  const rawFunding = await getUserFundingJson(address, options);

  if (!rawFunding || rawFunding.length === 0) {
    console.warn(`No user funding found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "userFunding",
      address: address,
      message: "No user funding found",
    });
    return [];
  }

  const parsedFunding: UserFunding[] = [];

  for (const funding of rawFunding) {
    const parsed = parseUserFunding(funding);
    if (parsed) {
      parsedFunding.push(parsed);
    }
  }

  console.log(
    `Parsed ${parsedFunding.length} user funding records for address ${address}`,
  );
  return parsedFunding;
}
