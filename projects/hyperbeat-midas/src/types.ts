import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  vaultAddress: string;
  oracleAddress: string;
  startBlock: number;
}

export type Id = "hyperbeat_usdt";
