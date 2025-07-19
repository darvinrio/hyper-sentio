import { BigDecimal } from "@sentio/sdk";
import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";
import { BytesLike } from "ethers";

export type Id = "felix_vault_usdhl_999";

export interface ERCConfig {
  network: EthChainId;
  tokenAddress: string;
  decimals: number;
  startBlock: number;
  points: PointInfo[];
  morphoBlueAddress: string;
  marketId: BytesLike;
  supplyToken: Token;
}

// ERC20 State
export interface ERC20State {
  supply: BigDecimal;
  exchangeRate: BigDecimal;
  usdPrice: BigDecimal;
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
  calcStartTimestamp: bigint;
  calcEndTimestamp: bigint;
}

export interface GroupedPoints {
  pointId: string;
  totalPointsEarned: BigDecimal;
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
