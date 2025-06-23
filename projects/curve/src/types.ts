import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export type Id =
  | "curve_usdt0_usde_999"
  | "curve_usde_usdt0_hwhlp_999"
  | "curve_hwhlp_usdhl_999"
  | "curve_usdxl_usdhl_hwhlp_999";

export interface VeloVammConfig {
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

// POINTS (might want to move to swentio-utils)
export interface PointInfo {
  campaignId: string;
  pointId: string;
  startTimestamp: bigint;
  endTimestamp: bigint;
  baseRatePerHour: number | BigDecimal;
  multiplier: number;
}

export interface PointOutput {
  campaignId: string;
  pointId: string;
  pointSeconds: bigint;
  pointsEarned: BigDecimal;
  pointSpeed: BigDecimal;
  calcStartTimestamp: bigint;
  calcEndTimestamp: bigint;
}

export interface GroupedPoints {
  pointId: string;
  totalPointsEarned: BigDecimal;
  totalPointSpeed: BigDecimal;
}

export interface AprOutput {
  aprId: "supply" | "reward" | "underlying" | "borrow";
  apr: BigDecimal;
}

export interface BalanceOutput {
  token: string;
  symbol: string;
  native: BigDecimal;
  usd: BigDecimal;
}
