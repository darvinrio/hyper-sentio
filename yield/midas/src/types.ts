import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  vaultAddress: string;
  underlyingToken: Token;
  vaultDecimals: number;
  oracleAddress: string;
  oracleDecimals: number;
  startBlock: number;
  whitelistedAddresses?: string[];
}

export type Id =
  | "hyperbeat_dnhype_999"
  | "hyperbeat_lsthype_999"
  | "hyperbeat_liqhype_999"
  | "hyperbeat_usdt_999"
  | "hyperbeat_usdc_999"
  | "hyperbeat_dnpump_999"
  | "hyperbeat_wvlp_999";
