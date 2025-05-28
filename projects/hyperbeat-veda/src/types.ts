import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  vaultType: vaultType;
  decimals: number;
  vaultAddress: string;
  accountantAddress: string;
  startBlock: number;
}

export type Id =
  | "hyperbeat_hypeeth"
  | "hyperbeat_hypeusd"
  | "hyperbeat_hypebtc"
  | "test_earnbtc";

export type vaultType = "Veda" | "Nucleus";
