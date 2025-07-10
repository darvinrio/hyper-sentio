import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";
import { BytesLike } from "ethers";
import {
  BorrowEvent,
  RepayEvent,
  SupplyCollateralEvent,
  SupplyEvent,
  WithdrawCollateralEvent,
  WithdrawEvent,
} from "./types/eth/morpho.js";

export type Id = "felix_hwhlp_usdhl_999";

export interface MorphoConfig {
  network: EthChainId;
  vault: string;
  marketId: BytesLike;
  collateral: TokenConfig;
  loan: TokenConfig;
  startBlock: number;
}

export interface MorphoState {
  collateral: BigDecimal,
  supply: BigDecimal;
  loan: BigDecimal,
  borrowApr: BigDecimal;
  loanToSharesRatio: BigDecimal;
  supplyToSharesRatio: BigDecimal;
}


export type MorphoUserEvent =
  | BorrowEvent
  | SupplyEvent
  | WithdrawEvent
  | RepayEvent
  | SupplyCollateralEvent
  | WithdrawCollateralEvent;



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
