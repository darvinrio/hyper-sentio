import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import {
  BalanceOutput,
  PointInfo,
} from "@swell-network/swentio-utils/dist/shared/types.js";
import { Token } from "@uniswap/sdk-core";

export type Id =
  | "curve_usde_usdt0_hwhlp_999"
  | "curve_hwhlp_usdhl_999"
  | "curve_usdxl_usdhl_hwhlp_999"
  | "curve_whype_hwype_999";

export interface CurveConfig {
  network: EthChainId;
  poolAddress: string;
  poolDecimals: number;
  gauge?: {
    address: string;
    startBlock: number;
  };
  convex?: {
    address: string;
    startBlock: number;
    voterProxy: string;
  };
  lpt?: string;
  startBlock: number;
  tokens: TokenConfig[];
}

interface TokenConfig {
  token: Token;
  points: PointInfo[];
}

// Pool State
export interface PoolState {
  supply: BigDecimal;
  supplyBreakdown: BalanceOutput[];
  apr: AprOutput[];
  usdPrices: BigDecimal[];
  tokenToSupplyRatios: BigDecimal[];
  // ethPrice: BigDecimal;
}
