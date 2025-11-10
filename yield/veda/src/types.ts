import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  vaultType: vaultType;
  decimals: number;
  vaultAddress: string;
  accountantAddress: string;
  underlyingAddress: string;
  whitelistedAddresses?: string[];
  startBlock: number;
}

export type Id =
  | "hyperbeat_hypeeth_1"
  | "hyperbeat_hypeusd_1"
  | "hyperbeat_hypebtc_1"
  | "swell_earneth_1"
  | "swell_earnbtc_1"
  | "looping_lhype_999"
  | "kinetiq_vkhype_999";

// additions here will require additons in processor.ts -> L52
// `const accountantContract =`
export type vaultType = "Veda" | "Nucleus";
