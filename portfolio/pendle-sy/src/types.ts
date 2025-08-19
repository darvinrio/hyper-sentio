import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id =
  | "pendlesy_hwhlp_1"
  | "pendlesy_hwhlp_999"
  | "pendlesy_hwhype_999";

export interface PendleConfig {
  network: EthChainId;
  SY: string;
  LP: string;
  UNDERLYING: string;
  startBlock: number;
  symbol: string;
  decimals: number;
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
