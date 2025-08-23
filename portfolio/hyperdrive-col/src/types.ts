import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";
import { Token } from "@uniswap/sdk-core";

export type Id = "hydrive_col_hwhlp_999";

export interface HyperDriveConfig {
  network: EthChainId;
  marketAddress: string;
  marketId: bigint;
  startBlock: number;
  collateral: Token;
  marketLens: string;
  accountLens: string;
  points: PointInfo[];
}

// ERC20 State
export interface ERC20State {
  supply: BigDecimal;
  exchangeRate: BigDecimal;
  usdPrice: BigDecimal;
  // ethPrice: BigDecimal;
}
