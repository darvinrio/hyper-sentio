import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  decimals: number;
  vaultAddress: string;
  overseerAddress: string;
  startBlock: number;
}

export type Id = "sthype_999";
