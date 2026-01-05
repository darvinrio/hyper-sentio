import { Token } from "@uniswap/sdk-core";
import { EthChainId } from "@sentio/sdk/eth";

export interface RedemptionVaultConfig {
  vaultToken: Token;
  startBlock: number;
  vaultUnderlying: Token;
  redemptionVault: string;
}

export interface RedemptionBatchConfig {
  network: EthChainId;
  redemptionVaults: RedemptionVaultConfig[];
}
