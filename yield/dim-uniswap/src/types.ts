import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";
import { FeeAmount } from "@uniswap/v3-sdk";

export type Id =
  | "projectx_whype_khype_100_999"
  | "hyperswap_whype_behype_100_999"
  | "hyperswap_whype_wsthype_100_999";

type NftChecker = (ctx: EthContext, tokenId: bigint) => Promise<boolean>;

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
