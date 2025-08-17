import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface VaultConfig {
  network: EthChainId;
  protocol: string;
  lendingPool: string;
  configurator: string;
  dataProvider: string;
  addressProvider: string;
  startBlock: number;
  prefix: string;
  whitelistedAtokens: AToken[];
  whitelistedAddresses?: string[];
}

export type Id = "hypurrfi_999" | "hyperlend_999";

export interface AToken {
  aToken: string;
  underlying: Token;
  startBlock: number;
  yieldAgainst?: Token;
}

export interface ReserveData {
  liquidityIndex: bigint;
  liquidityRate: bigint;
}
