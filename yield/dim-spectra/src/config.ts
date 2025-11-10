import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { Token } from "@uniswap/sdk-core";

export const configs: Record<Id, VaultConfig> = {
  spectrapt_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Spectra PT",
    // startBlock: 1937868, // starting for WSTHYPE_AMM_LP deployment
    startBlock: 9691348, // starting for PT-hwHYPE deployment
    whitelistedTokens: [
      {
        token: new Token(
          999,
          "0xE850283fE71d3a4758b4AFfAfC6372C3f0DE12EF",
          18,
          "swPT-liqHYPE",
        ),
        lpToken: "0x4edc00fa2018d85C87d7dC26AaE72bb3DC41E58f",
        assetToken: HYPER_EVM_TOKENS.LIQHYPE,
        underlyingToken: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 8767667,
        expiry: 1756598400,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
};
