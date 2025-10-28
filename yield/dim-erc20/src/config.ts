import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import {
  BASE_TOKENS,
  HYPER_EVM_TOKENS,
  MAINNET_TOKENS,
} from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, VaultConfig> = {
  erc20_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Hyperliquid",
    // startBlock: 8548, // starting for LHYPE deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
    startBlock: 3270801, // hbUSDT start
    // startBlock: 6030819, // starting from hwHLP deployment
    whitelistedTokens: [
      {
        underlying: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 0,
      },
      {
        underlying: HYPER_EVM_TOKENS.KHYPE,
        startBlock: 7635402,
      },
      {
        underlying: HYPER_EVM_TOKENS.LHYPE,
        startBlock: 8486,
      },
      {
        underlying: HYPER_EVM_TOKENS.HBHYPE,
        startBlock: 2027830,
      },
      {
        underlying: HYPER_EVM_TOKENS.LIQHYPE,
        startBlock: 8725943,
      },
      {
        underlying: HYPER_EVM_TOKENS.USDC,
        startBlock: 10934119,
      },
      {
        underlying: HYPER_EVM_TOKENS.USDT0,
        startBlock: 3161820,
      },
      {
        underlying: HYPER_EVM_TOKENS.USDE,
        startBlock: 3073749,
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
        underlying: HYPER_EVM_TOKENS.WSTHYPE_AMM_LP,
        startBlock: 1937868,
      },
      {
        underlying: HYPER_EVM_TOKENS.KHYPE_AMM_LP,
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
        underlying: HYPER_EVM_TOKENS.PT_HWHYPE_18_DEC_2025_999,
        startBlock: 11469088,
      },
      {
        underlying: HYPER_EVM_TOKENS.PT_KHYPE_13_NOV_2025_999,
        startBlock: 9691348,
      },
      {
        underlying: HYPER_EVM_TOKENS.PT_VKHYPE_13_NOV_2025_999,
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
        underlying: MAINNET_TOKENS.USDC,
        startBlock: 6082465,
      },
      {
        underlying: MAINNET_TOKENS.USDT,
        startBlock: 4634748,
      },
      {
        underlying: MAINNET_TOKENS.USDE,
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
        underlying: BASE_TOKENS.USDC,
        startBlock: 2797221,
      },
      {
        underlying: BASE_TOKENS.USDE,
        startBlock: 15768548,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
};
