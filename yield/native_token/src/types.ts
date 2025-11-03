import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface VaultConfig {
  network: EthChainId;
  underlying: Token;
  startBlock: number;
  whitelistedAddresses: string[];
  totalSupply: bigint;
  symbol: string;
}

export type Id = "native_hyperevm_999";
