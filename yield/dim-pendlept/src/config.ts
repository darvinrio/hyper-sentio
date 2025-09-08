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
  pendlept_v2_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "PendlePT",
    factory: "0x44A2DdF5339FfdE8c23AF4099a64Def59b11b128",
    commonDeploy: "0x2Ed473F528E5B320f850d17ADfe0e558f0298aA9",
    startBlock: 9665302, // pendle start
    // startBlock: 9691348, // starting for PT-hwHYPE deployment
    whitelistedAssets: [
      HYPER_EVM_TOKENS.WHYPE,
      HYPER_EVM_TOKENS.USDE,
      HYPER_EVM_TOKENS.USDT0,
      HYPER_EVM_TOKENS.USDHL,
    ],
    whitelistedAddresses: WHITELIST_ADDRESSES,
  },
};
