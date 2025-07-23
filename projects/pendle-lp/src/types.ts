import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export type Id = "pendlelp_rsweth_20260626_1" | "pendlelp_hwhlp_20260925_1";

export interface PendleConfig {
  network: EthChainId;
  SY: string;
  PT: string;
  YT: string;
  LP: string;
  UNDERLYING: string;
  startBlock: number;
  expiry: number;
  symbol: string;
  decimals: number;
  penpie: {
    proxy: string;
    receiptToken: string;
    startBlock: number;
  };
  equilibria: {
    proxy: string;
    rewardPool: string;
    startBlock: number;
  };
  minApiTimestamp?: bigint;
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
