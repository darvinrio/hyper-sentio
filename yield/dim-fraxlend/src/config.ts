import { EthChainId } from "@sentio/sdk/eth";
import { Id, MorphoVaultConfig } from "./types.js";
import {
  HYPER_EVM_TOKENS,
} from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HYPEREVM_TRACK_VAULTS,
} from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, MorphoVaultConfig> = {
  fraxlend_999_v2: {
    network: EthChainId.HYPER_EVM,
    protocol: "Hypurrfi",
    deployerFactory: "0xaFa4a84894ec6A4B64E1D5279CA7C9c36c0366a8",
    // startBlock: 76531,
    factoryStartBlock: 2162967,
    startBlock: 2162967, // morpho start
    // startBlock: 6271281, // starting from feHYPE deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
    whitelistedAssets: [
      HYPER_EVM_TOKENS.WHYPE,
      HYPER_EVM_TOKENS.USDE,
      HYPER_EVM_TOKENS.USDT0,
      HYPER_EVM_TOKENS.USDHL,
      HYPER_EVM_TOKENS.USDC,
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
};
