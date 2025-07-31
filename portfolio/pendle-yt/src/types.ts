import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id = "pendleyt_rsweth_20260626_1" | "pendleyt_hwhlp_20260925_1";

export interface PendleConfig {
  network: EthChainId;
  SY: string;
  PT: string;
  YT: string;
  LP: string;
  UNDERLYING: string;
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

// ERC20 State
export interface ERC20State {
  supply: BigDecimal;
  exchangeRate: BigDecimal;
  usdPrice: BigDecimal;
  // ethPrice: BigDecimal;
}
