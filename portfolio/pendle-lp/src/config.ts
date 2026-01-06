import { PendleLPConfig, Id } from "./types.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
  HWHYPE_CAMPAIGN,
  HWHYPE_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";
import { pendleConfigs } from "@swell-network/swentio-utils/dist/pendle/constants.js";

export const configs: Record<Id, PendleLPConfig> = {
  pendlelp_hwhlp_20260925_1: {
    config: pendleConfigs.pendle_hwhlp_20260925_1,
    // points are only defined for SY component
    points: [
      HWHLP_INVARIANT,
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 3 }),
    ],
  },
  pendlelp_hwhlp_20251218_1: {
    config: pendleConfigs.pendle_hwhlp_20251218_1,
    // points are only defined for SY component
    points: [
      HWHLP_INVARIANT,
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 3 }),
    ],
  },
  pendlelp_hwhlp_20260626_1: {
    config: pendleConfigs.pendle_hwhlp_20260626_1,
    // points are only defined for SY component
    points: [
      HWHLP_INVARIANT,
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 3 }),
    ],
  },
  pendlelp_hwhlp_20261218_999: {
    config: pendleConfigs.pendle_hwhlp_20261218_999,
    // points are only defined for SY component
    points: [
      HWHLP_INVARIANT,
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 3 }),
    ],
  },
  pendlelp_hwhlp_20260626_999: {
    config: pendleConfigs.pendle_hwhlp_20260626_999,
    // points are only defined for SY component
    points: [
      HWHLP_INVARIANT,
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 3 }),
    ],
  },
  pendlelp_hwhype_20261218_999: {
    config: pendleConfigs.pendle_hwhype_20251218_999,
    // points are only defined for SY component
    points: [
      HWHYPE_INVARIANT,
      HWHYPE_CAMPAIGN(),
      HWHYPE_CAMPAIGN({ campaignId: "lp_campaign" }),
    ],
  },
  pendlelp_hwhype_20260626_999: {
    config: pendleConfigs.pendle_hwhype_20250626_999,
    // points are only defined for SY component
    points: [
      HWHYPE_INVARIANT,
      HWHYPE_CAMPAIGN(),
      HWHYPE_CAMPAIGN({ campaignId: "lp_campaign" }),
    ],
  },
};
