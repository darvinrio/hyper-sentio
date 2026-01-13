import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenConfig } from "@swell-network/swentio-utils/dist/shared/types.js";
import { FeeAmount } from "@uniswap/v3-sdk";

export type Id =
  | "kittenswap_hwhlp_usdt0_999"
  | "projectx_hwhlp_usdt0_999"
  | "projectx_hwhlp_usdt0_500_999"
  | "ultrasolid_hwhlp_usdt0_100_999"
  | "upheaval_hwhype_khype_500_999"
  | "projectx_hwusd_usdt0_200_999";

type NftChecker = (ctx: EthContext, tokenId: bigint) => Promise<boolean>;

export interface VeloConcentratedConfig {
  network: EthChainId;
  poolAddress: string;
  gaugeAddress?: string;
  startBlock: number;
  factory: string;
  tickSpacing: bigint;
  nftChecker?: "prjx";
  isPancakeswap?: boolean;
  // work around for Fee -> TickSpacing hardcoding in Uniswap v3-sdk
  fee: FeeAmount;
  kittenFee: number;
  nftManager: string;
  token0: TokenConfig;
  token1: TokenConfig;
}
