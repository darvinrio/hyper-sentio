import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import {
  AprOutput,
  TotalAprOutput,
} from "@swell-network/swentio-utils/dist/apr/types.js";
import { Token } from "@uniswap/sdk-core";

export interface ERC4626Config {
  network: EthChainId;
  vault: string;
  vaultName: string;
  protocol: string;
  startBlock: number;
  underlying: Token;
  aprStartTimestamp: bigint;
  whitelistedAddresses?: string[];
}


export type Id = "harmonix_hahype_999";
