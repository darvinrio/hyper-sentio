import { BigDecimal } from "@sentio/sdk";
import { PointInfo } from "./types.js";

export const HWHLP_INVARIANT: PointInfo = {
  campaignId: "invariant",
  pointId: "invariant",
  startTimestamp: BigInt(0) * 1000n, // from beginning
  endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
  baseRatePerHour: 1,
  multiplier: 1,
};

export const HWHYPE_INVARIANT: PointInfo = {
  campaignId: "hype_invariant",
  pointId: "hype_invariant",
  startTimestamp: BigInt(0) * 1000n, // from beginning
  endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
  baseRatePerHour: 1,
  multiplier: 1,
};

export const HWUSD_INVARIANT: PointInfo = {
  campaignId: "hwusd_invariant",
  pointId: "hwusd_invariant",
  startTimestamp: BigInt(0) * 1000n, // from beginning
  endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
  baseRatePerHour: 1,
  multiplier: 1,
};

export const HWAVE_INVARIANT: PointInfo = {
  campaignId: "hwave_invariant",
  pointId: "hwave_invariant",
  startTimestamp: BigInt(0) * 1000n, // from beginning
  endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
  baseRatePerHour: 1,
  multiplier: 1,
};

interface CampaignOptions {
  multiplier?: number;
  campaignId?: string;
  pointId?: string;
  startTimestamp?: bigint;
  endTimestamp?: bigint;
}

/**
 * Creates a HWHLP campaign configuration object with customizable parameters.
 *
 * This function generates a campaign object with default values that can be selectively
 * overridden using an options object. The campaign includes timing, identification,
 * and rate calculation parameters.
 *
 * @param options - Configuration options for the campaign (all optional)
 * @param options.multiplier - Rate multiplier for the campaign (default: 1)
 * @param options.campaignId - Unique identifier for the campaign (default: "base_campaign")
 * @param options.pointId - Point system identifier (default: "wave")
 * @param options.startTimestamp - Campaign start time as bigint timestamp in milliseconds (default: 0)
 * @param options.endTimestamp - Campaign end time as bigint timestamp in milliseconds (default: 3749148200000n)
 *
 * @note baseRatePerHour: BigDecimal - Base rate per hour (1/24)
 *
 * @returns Campaign configuration object containing:
 *   - campaignId: string - The campaign identifier
 *   - pointId: string - The point system identifier
 *   - startTimestamp: bigint - Start timestamp in milliseconds
 *   - endTimestamp: bigint - End timestamp in milliseconds
 *   - baseRatePerHour: BigDecimal - Base rate per hour (1/24)
 *   - multiplier: number - Rate multiplier
 *
 * @example
 * // Create campaign with all default values
 * const defaultCampaign = HWHLP_CAMPAIGN();
 * // Result: { campaignId: "base_campaign", pointId: "wave", multiplier: 1, ... }
 *
 * @example
 * // Override only the multiplier
 * const boostedCampaign = HWHLP_CAMPAIGN({ multiplier: 2.5 });
 * // Result: { campaignId: "base_campaign", pointId: "wave", multiplier: 2.5, ... }
 *
 * @example
 * // Override campaign identification
 * const namedCampaign = HWHLP_CAMPAIGN({
 *   campaignId: "summer_promo",
 *   pointId: "bonus_points"
 * });
 *
 * @example
 * // Create time-limited campaign
 * const limitedCampaign = HWHLP_CAMPAIGN({
 *   campaignId: "flash_sale",
 *   multiplier: 3,
 *   startTimestamp: BigInt(Date.now()),
 *   endTimestamp: BigInt(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
 * });
 *
 * @example
 * // Premium campaign with custom settings
 * const premiumCampaign = HWHLP_CAMPAIGN({
 *   campaignId: "vip_rewards",
 *   pointId: "premium_wave",
 *   multiplier: 5,
 *   startTimestamp: BigInt(1640995200000), // Jan 1, 2022
 *   endTimestamp: BigInt(1672531200000)    // Jan 1, 2023
 * });
 */
export const HWHLP_CAMPAIGN = (options: CampaignOptions = {}) => {
  const {
    multiplier = 1,
    campaignId = "base_campaign",
    pointId = "wave",
    startTimestamp = BigInt(0) * 1000n,
    endTimestamp = BigInt(3749148200) * 1000n,
  } = options;

  const baseRate = BigDecimal(1).div(BigDecimal(24));

  return {
    campaignId,
    pointId,
    startTimestamp,
    endTimestamp,
    baseRatePerHour: baseRate,
    multiplier,
  };
};

/**
 * Creates a HWHYPE campaign configuration object with customizable parameters.
 *
 * This function generates a campaign object with default values that can be selectively
 * overridden using an options object. The campaign includes timing, identification,
 * and rate calculation parameters.
 *
 * @param options - Configuration options for the campaign (all optional)
 * @param options.multiplier - Rate multiplier for the campaign (default: 1)
 * @param options.campaignId - Unique identifier for the campaign (default: "base_campaign")
 * @param options.pointId - Point system identifier (default: "wave")
 * @param options.startTimestamp - Campaign start time as bigint timestamp in milliseconds (default: 0)
 * @param options.endTimestamp - Campaign end time as bigint timestamp in milliseconds (default: 3749148200000n)
 *
 * @note baseRatePerHour: BigDecimal - Base rate per hour (50/24)
 *
 * @returns Campaign configuration object containing:
 *   - campaignId: string - The campaign identifier
 *   - pointId: string - The point system identifier
 *   - startTimestamp: bigint - Start timestamp in milliseconds
 *   - endTimestamp: bigint - End timestamp in milliseconds
 *   - baseRatePerHour: BigDecimal - Base rate per hour (50/24)
 *   - multiplier: number - Rate multiplier
 *
 * @example
 * // Create campaign with all default values
 * const defaultCampaign = HWHYPE_CAMPAIGN();
 * // Result: { campaignId: "base_campaign", pointId: "wave", multiplier: 1, ... }
 *
 * @example
 * // Override only the multiplier
 * const boostedCampaign = HWHYPE_CAMPAIGN({ multiplier: 2.5 });
 * // Result: { campaignId: "base_campaign", pointId: "wave", multiplier: 2.5, ... }
 *
 * @example
 * // Override campaign identification
 * const namedCampaign = HWHYPE_CAMPAIGN({
 *   campaignId: "summer_promo",
 *   pointId: "bonus_points"
 * });
 *
 * @example
 * // Create time-limited campaign
 * const limitedCampaign = HWHYPE_CAMPAIGN({
 *   campaignId: "flash_sale",
 *   multiplier: 3,
 *   startTimestamp: BigInt(Date.now()),
 *   endTimestamp: BigInt(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
 * });
 *
 * @example
 * // Premium campaign with custom settings
 * const premiumCampaign = HWHYPE_CAMPAIGN({
 *   campaignId: "vip_rewards",
 *   pointId: "premium_wave",
 *   multiplier: 5,
 *   startTimestamp: BigInt(1640995200000), // Jan 1, 2022
 *   endTimestamp: BigInt(1672531200000)    // Jan 1, 2023
 * });
 */
export const HWHYPE_CAMPAIGN = (options: CampaignOptions = {}) => {
  const {
    multiplier = 1,
    campaignId = "base_campaign",
    pointId = "wave",
    startTimestamp = BigInt(0) * 1000n,
    endTimestamp = BigInt(3749148200) * 1000n,
  } = options;

  const baseRate = BigDecimal(50).div(BigDecimal(24));

  return {
    campaignId,
    pointId,
    startTimestamp,
    endTimestamp,
    baseRatePerHour: baseRate,
    multiplier,
  };
};

/** * Creates a HWUSD campaign configuration object with customizable parameters.
 *
 * This function generates a campaign object with default values that can be selectively
 * overridden using an options object. The campaign includes timing, identification,
 * and rate calculation parameters.
 *
 * @param options - Configuration options for the campaign (all optional)
 * @param options.multiplier - Rate multiplier for the campaign (default: 1)
 * @param options.campaignId - Unique identifier for the campaign (default: "hwusd_campaign")
 * @param options.pointId - Point system identifier (default: "hwusd")
 * @param options.startTimestamp - Campaign start time as bigint timestamp in milliseconds (default: 0)
 * @param options.endTimestamp - Campaign end time as bigint timestamp in milliseconds (default: 3749148200000n)
 *
 * @note baseRatePerHour: BigDecimal - Base rate per hour (2/24)
 *
 * @returns Campaign configuration object containing:
 *   - campaignId: string - The campaign identifier
 *   - pointId: string - The point system identifier
 *   - startTimestamp: bigint - Start timestamp in milliseconds
 *   - endTimestamp: bigint - End timestamp in milliseconds
 *   - baseRatePerHour: BigDecimal - Base rate per hour (2/24)
 *   - multiplier: number - Rate multiplier
 *
 * @example
 * // Create campaign with all default values
 * const defaultCampaign = HWUSD_CAMPAIGN();
 * // Result: { campaignId: "hwusd_campaign", pointId: "hwusd", multiplier: 1, ... }
 *
 * @example
 * // Override only the multiplier
 * const boostedCampaign = HWUSD_CAMPAIGN({ multiplier: 2.5 });
 * // Result: { campaignId: "hwusd_campaign", pointId: "hwusd", multiplier: 2.5, ... }
 *
 * @example
 * // Override campaign identification
 * const namedCampaign = HWUSD_CAMPAIGN({
 *   campaignId: "summer_promo",
 *   pointId: "bonus_points"
 * });
 *
 * @example
 * // Create time-limited campaign
 * const limitedCampaign = HWUSD_CAMPAIGN({
 *   campaignId: "flash_sale",
 *   multiplier: 3,
 *   startTimestamp: BigInt(Date.now()),
 *   endTimestamp: BigInt(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
 * });
 *
 * @example
 * // Premium campaign with custom settings
 * const premiumCampaign = HWUSD_CAMPAIGN({
 *   campaignId: "vip_rewards",
 *   pointId: "premium_hwusd",
 *   multiplier: 5,
 *   startTimestamp: BigInt(1640995200000), // Jan 1, 2022
 *   endTimestamp: BigInt(1672531200000)    // Jan 1, 2023
 * });
 */
export const HWUSD_CAMPAIGN = (options: CampaignOptions = {}) => {
  const {
    multiplier = 1,
    campaignId = "base_campaign",
    pointId = "wave",
    startTimestamp = BigInt(0) * 1000n,
    endTimestamp = BigInt(3749148200) * 1000n,
  } = options;

  const baseRate = BigDecimal(2).div(BigDecimal(24));
  return {
    campaignId,
    pointId,
    startTimestamp,
    endTimestamp,
    baseRatePerHour: baseRate,
    multiplier,
  };
};
