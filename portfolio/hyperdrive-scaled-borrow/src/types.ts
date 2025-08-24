import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";
import { Token } from "@uniswap/sdk-core";

export type Id = "hydrive_pioneer_usdt0_999";

export interface HyperDriveBorrowConfig {
  network: EthChainId;
  marketAddress: string;
  marketId: bigint;
  underlying: Token;
  pointEarningCollaterals: CollateralConfig[];
  startBlock: number;
  points: PointInfo[];
  marketLens: string;
  accountLens: string;
}

export interface CollateralConfig {
  token: Token;
  points: PointInfo[];
}

export interface HyperDriveState {
  totalSupply: BigDecimal;
  totalBorrow: BigDecimal;
  totalSupplyScaled: BigDecimal;
  rateUnderlying: BigDecimal;
}
