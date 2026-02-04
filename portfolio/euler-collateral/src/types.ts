import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";
import { Token } from "@uniswap/sdk-core";

export type Id =
  | "euler_col_hwhlp_1"
  | "euler_col_pthwhlp_1"
  | "mewler_col_hwhype_999";

export interface EulerConfig {
  network: EthChainId;
  vaultAddress: string;
  vaultDecimals: number;
  debtAddress: string;
  symbol: string;
  startBlock: number;
  points: PointInfo[];
  underlying: Token;
  vaultLens: string;
  evc: string;
}

// ERC20 State
export interface ERC20State {
  supply: BigDecimal;
  exchangeRate: BigDecimal;
  usdPrice: BigDecimal;
  // ethPrice: BigDecimal;
}
