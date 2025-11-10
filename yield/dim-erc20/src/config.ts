import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import {
  BASE_TOKENS,
  HYPER_EVM_TOKENS,
  MAINNET_TOKENS,
} from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, VaultConfig> = {
  erc20_999_v2: {
    network: EthChainId.HYPER_EVM,
    protocol: "Hyperliquid",
    // startBlock: 8548, // starting for LHYPE deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
    // startBlock: 3270801, // hbUSDT start
    startBlock: 2027830, // hbHYPE start
    // startBlock: 6030819, // starting from hwHLP deployment
    whitelistedTokens: [
      {
        token: HYPER_EVM_TOKENS.WHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 0,
      },
      {
        token: HYPER_EVM_TOKENS.WSTHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 25412,
      },
      {
        token: HYPER_EVM_TOKENS.KHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 7635402,
      },
      {
        token: HYPER_EVM_TOKENS.LHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 8486,
      },
      {
        token: HYPER_EVM_TOKENS.HBHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 2027830,
      },
      {
        token: HYPER_EVM_TOKENS.BEHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 12965070,
      },
      {
        token: HYPER_EVM_TOKENS.MHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 457571,
      },
      {
        token: HYPER_EVM_TOKENS.LIQHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 8725943,
      },
      {
        token: HYPER_EVM_TOKENS.USDC,
        startBlock: 10934119,
      },
      {
        token: HYPER_EVM_TOKENS.USDT0,
        startBlock: 3161820,
      },
      {
        token: HYPER_EVM_TOKENS.USDE,
        startBlock: 3073749,
      },
      {
        token: HYPER_EVM_TOKENS.THBILL,
        startBlock: 10187883,
      },
      {
        token: HYPER_EVM_TOKENS.WHLP,
        startBlock: 6073580,
      },
      {
        token: HYPER_EVM_TOKENS.USDHL,
        startBlock: 4714837,
      },
      {
        token: HYPER_EVM_TOKENS.USR,
        startBlock: 2925638,
      },
      {
        token: HYPER_EVM_TOKENS.RLP,
        startBlock: 2925545,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  valantis_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Valantis",
    // startBlock: 1937868, // starting for WSTHYPE_AMM_LP deployment
    startBlock: 6195763,
    // startBlock: 7773262, // starting for KHYPE_AMM_LP deployment
    whitelistedTokens: [
      {
        token: HYPER_EVM_TOKENS.WSTHYPE_AMM_LP,
        startBlock: 1937868,
      },
      {
        token: HYPER_EVM_TOKENS.KHYPE_AMM_LP,
        startBlock: 7773262,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  pendlept_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "PendlePT",
    // startBlock: 1937868, // starting for WSTHYPE_AMM_LP deployment
    startBlock: 9691348, // starting for PT-hwHYPE deployment
    whitelistedTokens: [
      {
        token: HYPER_EVM_TOKENS.PT_HWHYPE_18_DEC_2025_999,
        startBlock: 11469088,
      },
      {
        token: HYPER_EVM_TOKENS.PT_KHYPE_13_NOV_2025_999,
        startBlock: 9691348,
      },
      {
        token: HYPER_EVM_TOKENS.PT_VKHYPE_13_NOV_2025_999,
        startBlock: 10846584,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  erc20_1: {
    network: EthChainId.ETHEREUM,
    protocol: "Ethereum",
    startBlock: 23433451, // starting from hwUSD deployment
    whitelistedTokens: [
      {
        token: MAINNET_TOKENS.USDC,
        startBlock: 6082465,
      },
      {
        token: MAINNET_TOKENS.USDT,
        startBlock: 4634748,
      },
      {
        token: MAINNET_TOKENS.USDE,
        startBlock: 18571358,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  erc20_8453: {
    network: EthChainId.BASE,
    protocol: "Base",
    startBlock: 35972908, // starting from hwUSD deployment
    whitelistedTokens: [
      {
        token: BASE_TOKENS.USDC,
        startBlock: 2797221,
      },
      {
        token: BASE_TOKENS.USDE,
        startBlock: 15768548,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
};
