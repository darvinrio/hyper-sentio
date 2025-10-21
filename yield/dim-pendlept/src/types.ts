import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface VaultConfig {
  network: EthChainId;
  protocol: string;
  factory: string;
  commonDeploy: string;
  // replace gas token with appropriate token for price fetching
  nullOverride?: Token;
  startBlock: number;
  // whitelistedTokens: {
  //   underlying: Token;
  //   startBlock: number;
  // }[];
  whitelistedAssets: Token[];
  whitelistedAddresses?: string[];
}

export type Id = "pendlept_v2_999";
