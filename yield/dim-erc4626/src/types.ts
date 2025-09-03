import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import {
  AprOutput,
  TotalAprOutput,
} from "@swell-network/swentio-utils/dist/apr/types.js";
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

export interface HyDriveLstState {
  usdPrice: BigDecimal;
  lastRate: BigDecimal;
  rateLastUpdatedAt: BigInt;
  aprSinceInception: BigDecimal;
  aprBreakdown: AprOutput[];
  aprTotal: TotalAprOutput;
}

export type Id = "hyperdrive_hyped_999";
