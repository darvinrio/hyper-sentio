import { EthChainId } from "@sentio/sdk/eth";
import { Id, HyDriveLstConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

export const MULTICALL = "0xcA11bde05977b3631167028862bE2a173976CA11";
export const BATCH_SIZE = 256;
const WHITELIST_ADDRESSES = [
  "0x4DE03cA1F02591B717495cfA19913aD56a2f5858", // hwHYPE
  "0x5064D3E2906317905f1d59663D5Fa257c15a704a", // hbUSDT
  "0xd317d8bf73fcb1758baa772819163b452d6e2b01", // hbUSDT
  "0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB", // hbHYPE
  "0x197f1a807c3188dd6ce38759acc796721fc35292", // hbHYPE
  "0x9BA2EDc44E0A4632EB4723E81d4142353e1bB160", // vkHYPE
];

export const configs: Record<Id, HyDriveLstConfig> = {
  hyperdrive_hyped_999: {
    network: EthChainId.HYPER_EVM,
    vault: "0x4d0fF6a0DD9f7316b674Fb37993A3Ce28BEA340e",
    vaultName: "HYPED",
    protocol: "HyperDrive",
    startBlock: 10664743,
    underlying: HYPER_EVM_TOKENS.WHYPE,
    aprStartTimestamp: 1754741520n, // Sat Aug 09 2025 12:12:00 GMT+0000
    whitelistedAddresses: WHITELIST_ADDRESSES,
  },
};
