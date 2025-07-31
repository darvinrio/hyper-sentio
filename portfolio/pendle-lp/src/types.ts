import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import {
  BalanceOutput,
  PointInfo,
} from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id = "pendlelp_rsweth_20260626_1" | "pendlelp_hwhlp_20260925_1";

export interface PendleConfig {
  network: EthChainId;
  SY: string;
  PT: string;
  YT: string;
  LP: string;
  UNDERLYING: string;
  underlyingSymbol: string;
  startBlock: number;
  expiry: number;
  symbol: string;
  decimals: number;
  penpie: {
    proxy: string;
    receiptToken: string;
    startBlock: number;
  };
  equilibria: {
    proxy: string;
    rewardPool: string;
    startBlock: number;
  };
  minApiTimestamp?: bigint;
  points: PointInfo[];
}

// Pool State
export interface PoolState {
  supply: BigDecimal;
  supplyBreakdown: BalanceOutput[];
  // apr: AprOutput[];
  // usdPrices: BigDecimal[];
  // tokenToSupplyRatios: BigDecimal[];
  // ethPrice: BigDecimal;
}
