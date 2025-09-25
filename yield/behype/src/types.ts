import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  decimals: number;
  vaultAddress: string;
  stakingCore: string;
  withdrawalManager: string;
  startBlock: number;
}

export type Id = "behype_999";
