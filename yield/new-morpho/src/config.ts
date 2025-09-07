import { EthChainId } from "@sentio/sdk/eth";
import { Id, MorphoVaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

const WHITELIST_ADDRESSES = [
  "0x4DE03cA1F02591B717495cfA19913aD56a2f5858", // hwHYPE
  "0x5064D3E2906317905f1d59663D5Fa257c15a704a", // hbUSDT
  "0xd317d8bf73fcb1758baa772819163b452d6e2b01", // hbUSDT
  "0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB", // hbHYPE
  "0x197f1a807c3188dd6ce38759acc796721fc35292", // hbHYPE
];

export const configs: Record<Id, MorphoVaultConfig> = {
  felix_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Morpho",
    morphoBlue: "0x68e37dE8d93d3496ae143F2E900490f6280C57cD",
    metaMorphoFactory: "0xec051b19d654C48c357dC974376DeB6272f24e53",
    // startBlock: 76531,
    startBlock: 1988429, // starting from morpho deployment
    // startBlock: 6271281, // starting from feHYPE deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
    whitelistedAssets: [
      HYPER_EVM_TOKENS.WHYPE,
      HYPER_EVM_TOKENS.USDE,
      HYPER_EVM_TOKENS.USDT0,
      HYPER_EVM_TOKENS.USDHL,
    ],
    whitelistedVaults: [
      {
        // hyHYPE
        vault: "0x2900ABd73631b2f60747e687095537B673c06A76",
        vaultName: "feHYPE",
        underlying: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 6271281,
      },
    ],
    whitelistedAddresses: WHITELIST_ADDRESSES,
  },
};
