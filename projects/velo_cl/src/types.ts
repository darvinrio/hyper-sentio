import { BigDecimal } from "@sentio/sdk";
import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";
import { FeeAmount } from "@uniswap/v3-sdk";

export type Id = "kittenswap_whype_lhype_999" | "kittenswap_hwhlp_usdt0_999";

export interface VeloConcentratedConfig {
  network: EthChainId;
  poolAddress: string;
  gaugeAddress?: string;
  startBlock: number;
  factory: string;
  tickSpacing: bigint;
  // work around for Fee -> TickSpacing hardcoding in Uniswap v3-sdk
  fee: FeeAmount;
  kittenFee: number;
  nftManager: string;
  token0: TokenConfig;
  token1: TokenConfig;
}

interface TokenConfig {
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
