import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";
import { FeeAmount } from "@uniswap/v3-sdk";

export type Id =
  | "projectx_whype_khype_100_999"
  | "hyperswap_whype_behype_100_999"
  | "hyperswap_whype_wsthype_100_999"
  | "hyperswap_rlp_usr_500_999"
  | "hyperswap_usde_usdt0_100_999";

export interface VeloConcentratedConfig {
  network: EthChainId;
  name: string;
  poolAddress: string;
  gaugeAddress?: string;
  startBlock: number;
  factory: string;
  tickSpacing: bigint;
  nftChecker?: "prjx";
  // work around for Fee -> TickSpacing hardcoding in Uniswap v3-sdk
  fee: FeeAmount;
  kittenFee: number;
  nftManager: string;
  token0: Token;
  token1: Token;
  whitelistedAddresses?: string[];
}

export interface PoolState {
  sqrtPriceX96: bigint;
  tick: bigint;
  observationIndex: bigint;
  observationCardinality: bigint;
  observationCardinalityNext: bigint;
  unlocked: boolean;
}

export interface PoolNftPosition {
  nonce: bigint;
  operator: string;
  token0: string;
  token1: string;
  fee: bigint;
  tickLower: bigint;
  tickUpper: bigint;
  liquidity: bigint;
  feeGrowthInside0LastX128: bigint;
  feeGrowthInside1LastX128: bigint;
  tokensOwed0: bigint;
  tokensOwed1: bigint;
}
