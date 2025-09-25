import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";

export const configs: Record<Id, VaultConfig> = {
  behype_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "Hyperbeat beHYPE",
    decimals: 18,
    vaultAddress: "0xd8FC8F0b03eBA61F64D08B0bef69d80916E5DdA9",
    stakingCore: "0xCeaD893b162D38e714D82d06a7fe0b0dc3c38E0b",
    withdrawalManager: "0x9d0B0877b9f2204CF414Ca7862E4f03506822538",
    startBlock: 12965070,
  },
};
