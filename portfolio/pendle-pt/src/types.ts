import { BigDecimal } from "@sentio/sdk";
import { PendleConfig } from "@swell-network/swentio-utils/dist/pendle/types.js";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id =
  | "pendlept_hwhlp_20261218_999"
  | "pendlept_hwhlp_20260626_999"
  | "pendlept_hwhlp_20260925_1"
  | "pendlept_hwhlp_20251218_1"
  | "pendlept_hwhlp_20260626_1"
  | "pendlept_hwhype_20261218_999"
  | "pendlept_hwhype_20260626_999";

export interface PendlePTConfig {
  config: PendleConfig;
  points: PointInfo[];
}

// ERC20 State
export interface ERC20State {
  supply: BigDecimal;
  exchangeRate: BigDecimal;
  usdPrice: BigDecimal;
  // ethPrice: BigDecimal;
}
