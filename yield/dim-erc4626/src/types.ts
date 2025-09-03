import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";

export interface HyDriveLstConfig {
  network: EthChainId;
  vault: string;
  vaultName: string;
  protocol: string;
  startBlock: number;
  underlying: Token;
  aprStartTimestamp: bigint;
  whitelistedAddresses?: string[];
}

export type Id = "hyperdrive_hyped_999";
