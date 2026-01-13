import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface VaultConfig {
  id: VaultId;
  vaultName: string;
  vaultAddress: string;
  underlyingToken: Token;
  vaultDecimals: number;
  midasOracleAddress: string;
  hbOracleAddress?: string;
  oracleDecimals: number;
  startBlock: number;
  hbStartBlock?: number;
}

export interface MultiConfig {
  network: EthChainId;
  whitelistedAddresses?: string[];
  vaults: VaultConfig[];
}

export type VaultId =
  | "hyperbeat_dnhype_999"
  | "hyperbeat_lsthype_999"
  | "hyperbeat_liqhype_999"
  | "hyperbeat_usdt_999"
  | "hyperbeat_usdc_999"
  | "hyperbeat_dnpump_999"
  | "hyperbeat_wvlp_999";

export type Id = "hyperbeat_999";
