import { PendlePTConfig, Id } from "./types.js";
import { pendleConfigs } from "@swell-network/swentio-utils/dist/pendle/constants.js";

export const configs: Record<Id, PendlePTConfig> = {
  pendlept_hwhlp_20260925_1: {
    config: pendleConfigs.pendle_hwhlp_20260925_1,
    // points are only defined for SY component
    points: [],
  },
  pendlept_hwhlp_20260626_999: {
    config: pendleConfigs.pendle_hwhlp_20260626_999,
    // points are only defined for SY component
    points: [],
  },
  pendlept_hwhlp_20260626_1: {
    config: pendleConfigs.pendle_hwhlp_20260626_1,
    // points are only defined for SY component
    points: [],
  },
  pendlept_hwhype_20260626_999: {
    config: pendleConfigs.pendle_hwhype_20260626_999,
    // points are only defined for SY component
    points: [],
  },
  pendlept_hwhlp_20251218_1: {
    config: pendleConfigs.pendle_hwhlp_20251218_1,
    // points are only defined for SY component
    points: [],
  },
  pendlept_hwhlp_20261218_999: {
    config: pendleConfigs.pendle_hwhlp_20261218_999,
    // points are only defined for SY component
    points: [],
  },
  pendlept_hwhype_20261218_999: {
    config: pendleConfigs.pendle_hwhype_20251218_999,
    // points are only defined for SY component
    points: [],
  },
};
