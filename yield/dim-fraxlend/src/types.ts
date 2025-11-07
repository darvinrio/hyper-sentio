import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface MorphoVaultConfig {
  network: EthChainId;
  protocol: string;
  deployerFactory: string;
  factoryStartBlock: number;
  startBlock: number;
  whitelistedAssets: Token[];
  // whitelistedVaults: MetaVault[];
  whitelistedAddresses?: string[];
}

export type Id = "fraxlend_999_v2";
