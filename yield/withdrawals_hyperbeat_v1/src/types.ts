import { Token } from "@uniswap/sdk-core";
import { EthChainId } from "@sentio/sdk/eth";

export interface RedemptionVaultConfig {
  vaultToken: Token;
  startBlock: number;
  vaultUnderlying: Token;
  redemptionVault: string;
  oracle: string;
  oracleDecimals: number;
}

export interface RedemptionBatchConfig {
  network: EthChainId;
  redemptionVaults: RedemptionVaultConfig[];
}
