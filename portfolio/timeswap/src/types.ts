import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export type Id = "timeswap_hwhlp_usdt0_999";

export interface TimeswapConfig {
  network: EthChainId;
  startBlock: number;
  v2TimeswapTokenAddress: string;
  v2TimeswapLiquidityTokenAddress: string;
  v2TimeswapLPTokenAddress: string;
  optionPairAddress: string;
  poolPairAddress: string;
  strike: {
    rate: bigint;
    // storing these here instead of calculating it everytime
    zeroToOne: bigint;
    oneToZero: bigint;
  };
  maturity: bigint;
  token0: TokenConfig;
  token1: TokenConfig;
}

export interface TokenConfig {
  token: Token;
  points: PointInfo[];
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
