import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface VaultConfig {
  network: EthChainId;
  protocol: string;
  lendingPool: string;
  configurator: string;
  dataProvider: string;
  addressProvider: string;
  noStableData: boolean; // Uses anotherAaveDataProvider ABI if true (bloody hyperlend)
  startBlock: number;
  prefix: string;
  whitelistedAtokens: AToken[];
  whitelistedAddresses?: string[];
}

export type Id = "hypurrfi_999_v2" | "hyperlend_999_v2";

export interface AToken {
  aToken: string;
  underlying: Token;
  startBlock: number;
  yieldAgainst?: Token;
  debt: string;
}

export interface ReserveData {
  liquidityIndex: bigint;
  liquidityRate: bigint;
}
