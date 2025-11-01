import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface VaultConfig {
  network: EthChainId;
  protocol: string;
  startBlock: number;
  whitelistedTokens: {
    token: Token;
    underlyingToken?: Token;
    startBlock: number;
  }[];
  whitelistedAddresses?: string[];
}

export type Id =
  | "erc20_999_v2"
  | "valantis_999"
  | "pendlept_999"
  | "erc20_8453"
  | "erc20_1";
