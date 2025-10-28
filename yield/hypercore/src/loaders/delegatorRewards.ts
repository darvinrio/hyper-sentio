/**
 * Delegator rewards loader functions
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./apiClient.js";
import { DelegatorRewards } from "../coreTypes/index.js";
import { EthContext } from "@sentio/sdk/eth";

/**
 * Raw API response interface for delegator rewards
 */
interface DelegatorRewardsApiResponse {
  time: number;
  source: string;
  totalAmount: string;
}

/**
 * Fetch delegator rewards JSON data from the Hyperliquid API
 */
export async function getDelegatorRewardsJson(
  address: string,
  options: ApiRequestOptions = {},
): Promise<DelegatorRewardsApiResponse[]> {
  return await HyperliquidApiClient.loadData<DelegatorRewardsApiResponse>(
    "delegatorRewards",
    address,
    {},
    options,
  );
}

/**
 * Parse raw API response to DelegatorRewards type
 */
function parseDelegatorRewards(
  rewards: DelegatorRewardsApiResponse,
): DelegatorRewards | null {
  try {
    if (!rewards.time || !rewards.source || !rewards.totalAmount) {
      console.warn("Missing required fields in rewards response");
      return null;
    }

    return {
      name: "DelegatorRewards",
      time: Number(rewards.time),
      source: rewards.source,
      totalAmount: Number(rewards.totalAmount),
    };
  } catch (error) {
    console.error("Error parsing DelegatorRewards:", error, rewards);
    return null;
  }
}

/**
 * Fetch delegator rewards and parse to TypeScript types
 */
export async function getDelegatorRewards(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<DelegatorRewards[]> {
  const rawRewards = await getDelegatorRewardsJson(address, options);

  if (!rawRewards || rawRewards.length === 0) {
    console.warn(`No delegator rewards found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "delegatorRewards",
      address: address,
      message: "No delegator rewards found",
    });
    return [];
  }

  const parsedRewards: DelegatorRewards[] = [];

  for (const rewards of rawRewards) {
    const parsed = parseDelegatorRewards(rewards);
    if (parsed) {
      parsedRewards.push(parsed);
    }
  }

  console.log(
    `Parsed ${parsedRewards.length} delegator rewards records for address ${address}`,
  );
  return parsedRewards;
}
