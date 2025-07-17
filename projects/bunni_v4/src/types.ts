import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";
import { BytesLike } from "ethers";

export type Id = "bunni_hwhlp_usdt_1";

export interface BunniConfig {
  network: EthChainId;
  bunniToken: string;
  bunniDecimals: number;
  bunniHub: string;
  bunniHook: string;
  bunniMaster: string;
  recurPoolKeyId?: string;
  poolId: BytesLike;
  startBlock: number;
  tokens: TokenConfig[];
}

interface TokenConfig {
  token: Token;
  hypothecation?: HypothecationConfig;
  points: PointInfo[];
}

export interface HypothecationConfig {
  vaultType: "euler" | "morpho";
  vault: string;
}

export type RecurPoolState = [
  bigint,
  bigint,
  bigint,
  bigint,
  bigint,
  bigint,
] & {
  lastUpdateTime: bigint;
  periodFinish: bigint;
  rewardRate: bigint;
  rewardPerTokenStored: bigint;
  totalSupply: bigint;
  zeroStakeRewardAccrued: bigint;
};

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
