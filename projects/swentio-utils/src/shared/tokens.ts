import { EthChainId } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES, MAINNET_TOKEN_ADDRESSES } from "./constants.js";
import { Token } from "@uniswap/sdk-core";

type MainnetTokens = "WETH" | "SWELL" | "KING" | "ENA"
export const MAINNET_TOKENS: Record<MainnetTokens, Token> = {
  WETH: new Token(
    Number(EthChainId.ETHEREUM),
    MAINNET_TOKEN_ADDRESSES.WETH,
    18,
    "WETH",
  ),
  SWELL: new Token(
    Number(EthChainId.ETHEREUM),
    MAINNET_TOKEN_ADDRESSES.SWELL,
    18,
    "SWELL",
  ),
  KING: new Token(
    Number(EthChainId.ETHEREUM),
    MAINNET_TOKEN_ADDRESSES.KING,
    18,
    "KING",
  ),
  ENA: new Token(
    Number(EthChainId.ETHEREUM),
    MAINNET_TOKEN_ADDRESSES.ENA,
    18,
    "ENA",
  ),
};

type HyperEvmTokens = "USDE" |"USDHL" |"USDT0" |"HWHLP" |"USDXL"
export const HYPER_EVM_TOKENS: Record<HyperEvmTokens, Token> = {
  USDE: new Token(
          999,
          HYPEREVM_TOKEN_ADDRESSES.USDE,
          18,
          "USDe",
        ),
  USDT0: new Token(
          999,
          HYPEREVM_TOKEN_ADDRESSES.USDT0,
          6,
          "USDT0",
        ),
  HWHLP:  new Token(
          999,
          HYPEREVM_TOKEN_ADDRESSES.HWHLP,
          6,
          "hwHLP",
        ),
     USDHL: new Token(
          999,
          HYPEREVM_TOKEN_ADDRESSES.USDHL,
          6,
          "USDhl",
        ) ,
        USDXL: new Token(
          999,
         HYPEREVM_TOKEN_ADDRESSES.USDXL,
          18,
          "USDXL",
        ),  
}