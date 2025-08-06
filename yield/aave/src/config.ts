import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

export const configs: Record<Id, VaultConfig> = {
  hypurrfi_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "HypurrFi",
    lendingPool: "0xceCcE0EB9DD2Ef7996e01e25DD70e461F918A14b",
    configurator: "0x532Bb57DE005EdFd12E7d39a3e9BF8E8A8F544af",
    startBlock: 76531,
    prefix: "hy",
    whitelistedAtokens: [
      {
        // hyUSDT
        aToken: "0x1Ca7e21B2dAa5Ab2eB9de7cf8f34dCf9c8683007",
        underlying: HYPER_EVM_TOKENS.USDT0,
        startBlock: 3593119,
      },
      {
        // hyUSDe
        aToken: "0x333819c04975554260AaC119948562a0E24C2bd6",
        underlying: HYPER_EVM_TOKENS.USDE,
        startBlock: 3503064,
      },
      {
        // hyHYPE
        aToken: "0x7C97cd7B57b736c6AD74fAE97C0e21e856251dcf",
        underlying: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 76531,
      },
    ],
    whitelistedAddresses: [
      "0x4DE03cA1F02591B717495cfA19913aD56a2f5858", // hwHYPE
    ],
  },
};
