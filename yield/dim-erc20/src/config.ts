import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

export const configs: Record<Id, VaultConfig> = {
  whype_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Hyperliquid",
    // startBlock: 76531,
    startBlock: 9855743, // starting from hwHYPE deployment
    whitelistedTokens: [
      {
        underlying: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 0,
      },
    ],
    whitelistedAddresses: [
      "0x4DE03cA1F02591B717495cfA19913aD56a2f5858", // hwHYPE
    ],
  },
};
