import {
  FRAXLEND_PAIRS,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  PENDLE_PTS,
} from "./constants.js";
import { Token } from "@uniswap/sdk-core";

export type MainnetTokens =
  | "WETH"
  | "SWELL"
  | "KING"
  | "ENA"
  | "HWHLP"
  | "USDT"
  | "USDC";
export const MAINNET_TOKENS: Record<MainnetTokens, Token> = {
  WETH: new Token(1, MAINNET_TOKEN_ADDRESSES.WETH, 18, "WETH"),
  SWELL: new Token(1, MAINNET_TOKEN_ADDRESSES.SWELL, 18, "SWELL"),
  KING: new Token(1, MAINNET_TOKEN_ADDRESSES.KING, 18, "KING"),
  ENA: new Token(1, MAINNET_TOKEN_ADDRESSES.ENA, 18, "ENA"),
  HWHLP: new Token(1, MAINNET_TOKEN_ADDRESSES.HWHLP, 6, "hwHLP"),
  USDT: new Token(1, MAINNET_TOKEN_ADDRESSES.USDT, 6, "USDT"),
  USDC: new Token(1, MAINNET_TOKEN_ADDRESSES.USDC, 6, "USDC"),
};

export type HyperEvmTokens =
  | "USDE"
  | "USDHL"
  | "USDT0"
  | "HWHLP"
  | "USDXL"
  | "HWHYPE"
  | "WHYPE"
  | "KHYPE"
  | "WSTHYPE"
  | "HWHLP_25_SEP_2025";
export const HYPER_EVM_TOKENS: Record<HyperEvmTokens, Token> = {
  USDE: new Token(999, HYPEREVM_TOKEN_ADDRESSES.USDE, 18, "USDe"),
  USDT0: new Token(999, HYPEREVM_TOKEN_ADDRESSES.USDT0, 6, "USDT0"),
  HWHLP: new Token(999, HYPEREVM_TOKEN_ADDRESSES.HWHLP, 6, "hwHLP"),
  USDHL: new Token(999, HYPEREVM_TOKEN_ADDRESSES.USDHL, 6, "USDhl"),
  USDXL: new Token(999, HYPEREVM_TOKEN_ADDRESSES.USDXL, 18, "USDXL"),
  HWHYPE: new Token(999, HYPEREVM_TOKEN_ADDRESSES.HWHYPE, 18, "hwHYPE"),
  WHYPE: new Token(999, HYPEREVM_TOKEN_ADDRESSES.WHYPE, 18, "WHYPE"),
  KHYPE: new Token(999, HYPEREVM_TOKEN_ADDRESSES.KHYPE, 18, "KHYPE"),
  WSTHYPE: new Token(999, HYPEREVM_TOKEN_ADDRESSES.WSTHYPE, 18, "WSTHYPE"),
  HWHLP_25_SEP_2025: new Token(
    999,
    PENDLE_PTS.HWHLP_25_SEP_2025,
    6,
    "PT-HWHLP",
  ),
};

export type FraxlendPairTokens = "HYUSDT";
export const FRAXLEND_PAIR_TOKENS: Record<FraxlendPairTokens, Token> = {
  HYUSDT: new Token(999, FRAXLEND_PAIRS.HWHLP_USDT0, 6, "hyUSDT"),
};
