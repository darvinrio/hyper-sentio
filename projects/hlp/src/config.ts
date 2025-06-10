import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";

export const configs: Record<Id, VaultConfig> = {
  lhype: {
    network: EthChainId.HYPER_EVM,
    vaultName: "loopedHype",
    vaultType: "Nucleus",
    decimals: 18,
    vaultAddress: "0x5748ae796AE46A4F1348a1693de4b50560485562",
    accountantAddress: "0xcE621a3CA6F72706678cFF0572ae8d15e5F001c3",
    startBlock: 8486,
    points: []
  }
};
