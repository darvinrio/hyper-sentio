import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  vaultAddress: string;
  vaultDecimals: number;
  oracleAddress: string;
  oracleDecimals: number;
  startBlock: number;
}

export type Id = "hyperbeat_usdt_999";
