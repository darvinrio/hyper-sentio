import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";

export const configs: Record<Id, VaultConfig> = {
  sthype_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "Thunderhead stHYPE",
    decimals: 18,
    vaultAddress: "0xfFaa4a3D97fE9107Cef8a3F48c069F577Ff76cC1",
    overseerAddress: "0xB96f07367e69e86d6e9C3F29215885104813eeAE",
    startBlock: 25412,
  },
};
