import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  decimals: number;
  aToken: string;
  underlying: string;
  lendingPool: string;
  startBlock: number;
}

export type Id = "hypurrfi_hyusdt_999" | "hypurrfi_hyhype_999";
