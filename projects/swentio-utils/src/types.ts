import { BigDecimal } from "@sentio/sdk";
import { Token } from "@uniswap/sdk-core";

export interface TokenConfig {
  token: Token;
  isSwell: boolean;
  elRate?: number;
  pearlRate?: number;
  l2pointRate?: number;
  symbioticRate?: number;
}

export interface TokenBalance {
  token: string;
  symbol: string;
  native: BigDecimal;
  usd: BigDecimal;
  eth: BigDecimal;
}

export interface TokenStatus {
  ethPrice: BigDecimal;
  usdPrice: BigDecimal;
  pearlExchangeRate: BigDecimal;
  eigenExchangeRate: BigDecimal;
  symbioticExchangeRate: BigDecimal;
}
export interface Blocks {
  ethereum: number;
  swellchain: number;
}

export type AprType = "MIN" | "MAX" | "SUPPLY" | "BORROW" | "REWARD";
export interface APR {
  apr: AprType;
  name: string;
  token: string;
  value: BigDecimal;
}
