import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, VaultConfig> = {
  pendlept_v2_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "Pendle",
    factory: "0x44A2DdF5339FfdE8c23AF4099a64Def59b11b128",
    commonDeploy: "0x2Ed473F528E5B320f850d17ADfe0e558f0298aA9",
    nullOverride: HYPER_EVM_TOKENS.WHYPE,
    // startBlock: 9665302, // pendle start
    startBlock: 3270801, // hbUSDT start
    // startBlock: 9691348, // starting for PT-hwHYPE deployment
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
