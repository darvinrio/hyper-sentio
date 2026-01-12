import { BigDecimal } from "@sentio/sdk";
import { PendleConfig } from "@swell-network/swentio-utils/dist/pendle/types.js";
import {
  BalanceOutput,
  PointInfo,
} from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id =
  | "pendlelp_hwhlp_20260925_1"
  | "pendlelp_hwhlp_20251218_1"
  | "pendlelp_hwhlp_20260626_1"
  | "pendlelp_hwhlp_20261218_999"
  | "pendlelp_hwhlp_20260626_999"
  | "pendlelp_hwhype_20261218_999"
  | "pendlelp_hwhype_20260626_999";

export interface PendleLPConfig {
  config: PendleConfig;
  points: PointInfo[];
}

// Pool State
export interface PoolState {
  supply: BigDecimal;
  supplyBreakdown: BalanceOutput[];
  // apr: AprOutput[];
  // usdPrices: BigDecimal[];
  // tokenToSupplyRatios: BigDecimal[];
  // ethPrice: BigDecimal;
}
