import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

const WHITELIST_ADDRESSES = [
  "0x4DE03cA1F02591B717495cfA19913aD56a2f5858", // hwHYPE
  "0x5064D3E2906317905f1d59663D5Fa257c15a704a", // hbUSDT
  "0xd317d8bf73fcb1758baa772819163b452d6e2b01", // hbUSDT
  "0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB", // hbHYPE
  "0x197f1a807c3188dd6ce38759acc796721fc35292", // hbHYPE
  "0x9BA2EDc44E0A4632EB4723E81d4142353e1bB160", // vkHYPE
];

export const configs: Record<Id, VaultConfig> = {
  erc20_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Hyperliquid",
    startBlock: 8548, // starting for LHYPE deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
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
    ],
    whitelistedAddresses: WHITELIST_ADDRESSES,
  },
  valantis_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Valantis",
    // startBlock: 1937868, // starting for WSTHYPE_AMM_LP deployment
    startBlock: 7773262, // starting for KHYPE_AMM_LP deployment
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
    whitelistedAddresses: WHITELIST_ADDRESSES,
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
    whitelistedAddresses: WHITELIST_ADDRESSES,
  },
};
