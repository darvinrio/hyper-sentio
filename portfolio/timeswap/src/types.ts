import { EthChainId } from "@sentio/sdk/eth";
import { TokenConfig } from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id = "timeswap_hwhlp_usdt0_999";

export interface TimeswapConfig {
  network: EthChainId;
  startBlock: number;
  v2TimeswapTokenAddress: string;
  v2TimeswapLiquidityTokenAddress: string;
  v2TimeswapLPTokenAddress: string;
  optionPairAddress: string;
  poolPairAddress: string;
  strike: {
    rate: bigint;
    // storing these here instead of calculating it everytime
    zeroToOne: bigint;
    oneToZero: bigint;
  };
  maturity: bigint;
  token0: TokenConfig;
  token1: TokenConfig;
}
