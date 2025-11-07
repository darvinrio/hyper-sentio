import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, VaultConfig> = {
  native_hyperevm_999: {
    network: EthChainId.HYPER_EVM,
    underlying: HYPER_EVM_TOKENS.WHYPE,
    // startBlock: 8548, // starting for LHYPE deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
    // startBlock: 3270801, //
    startBlock: 2027830, // hbHYPE start
    // startBlock: 6030819, // starting from hwHLP deployment
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
    totalSupply: 1000000000n,
    symbol: "HYPE",
  },
};
