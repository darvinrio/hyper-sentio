import { EthChainId } from "@sentio/sdk/eth";
import { Id, MorphoVaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, MorphoVaultConfig> = {
  morpho_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Morpho",
    morphoBlue: "0x68e37dE8d93d3496ae143F2E900490f6280C57cD",
    metaMorphoFactory: "0xec051b19d654C48c357dC974376DeB6272f24e53",
    // startBlock: 76531,
    // startBlock: 1988429, // starting from morpho deployment
    // startBlock: 6271281, // starting from feHYPE deployment
    startBlock: 9855743, // starting from hwHYPE deployment
    whitelistedAssets: [
      HYPER_EVM_TOKENS.WHYPE,
      HYPER_EVM_TOKENS.USDE,
      HYPER_EVM_TOKENS.USDT0,
      HYPER_EVM_TOKENS.USDHL,
    ],
    whitelistedAddresses: TRACK_VAULTS,
  },
};
