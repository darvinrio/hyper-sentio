import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface VaultConfig {
  network: EthChainId;
  protocol: string;
  startBlock: number;
  whitelistedTokens: {
    token: Token;
    lpToken: string;
    underlyingToken: Token;
    assetToken: Token;
    startBlock: number;
    expiry: number;
  }[];
  whitelistedAddresses?: string[];
}

export type Id = "spectrapt_999";
