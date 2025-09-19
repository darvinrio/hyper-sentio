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

export type Id =
  | "hyperbeat_dnhype_999"
  | "hyperbeat_lsthype_999"
  | "hyperbeat_usdt_999"
  | "hyperbeat_usdc_999"
  | "hyperbeat_dnpump_999"
  | "hyperbeat_wvlp_999";
