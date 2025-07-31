import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import {
  BalanceOutput,
  PointInfo,
} from "@swell-network/swentio-utils/dist/shared/types.js";
import { Token } from "@uniswap/sdk-core";
import { BytesLike } from "ethers";

export type Id = "bunni_hwhlp_usdt_1";

export interface BunniConfig {
  network: EthChainId;
  bunniToken: string;
  bunniDecimals: number;
  bunniHub: string;
  bunniHook: string;
  bunniMaster: string;
  recurPoolKeyId?: string;
  poolId: BytesLike;
  startBlock: number;
  tokens: TokenConfig[];
}

interface TokenConfig {
  token: Token;
  hypothecation?: HypothecationConfig;
  points: PointInfo[];
}

export interface HypothecationConfig {
  vaultType: "euler" | "morpho";
  vault: string;
}

export type RecurPoolState = [
  bigint,
  bigint,
  bigint,
  bigint,
  bigint,
  bigint,
] & {
  lastUpdateTime: bigint;
  periodFinish: bigint;
  rewardRate: bigint;
  rewardPerTokenStored: bigint;
  totalSupply: bigint;
  zeroStakeRewardAccrued: bigint;
};

// Pool State
export interface PoolState {
  supply: BigDecimal;
  supplyBreakdown: BalanceOutput[];
  apr: AprOutput[];
  usdPrices: BigDecimal[];
  tokenToSupplyRatios: BigDecimal[];
  // ethPrice: BigDecimal;
}
