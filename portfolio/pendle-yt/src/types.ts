import { BigDecimal } from "@sentio/sdk";
import { PendleConfig } from "@swell-network/swentio-utils/dist/pendle/types.js";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id =
  | "pendleyt_hwhlp_20260925_1"
  | "pendleyt_hwhlp_20260626_1"
  | "pendleyt_hwhlp_20251218_1"
  | "pendleyt_hwhlp_20261218_999"
  | "pendleyt_hwhlp_20260626_999"
  | "pendleyt_hwhype_20261218_999"
  | "pendleyt_hwhype_20260626_999";

export interface PendleYTConfig {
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
