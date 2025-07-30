import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  decimals: number;
  vaultAddress: string;
  oracleAddress: string;
  startBlock: number;
}

export type Id = "hyperbeat_hype" | "hyperbeat_ubtc";
