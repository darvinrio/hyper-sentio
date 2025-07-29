import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import {
  BalanceOutput,
  TokenConfig,
} from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id =
  | "bal_usdt0_hwhlp_999"

export interface BalConfig {
  network: EthChainId;
  vaultAddress: string;
  poolAddress: string;
  poolDecimals: number;
  gauge?: {
    address: string;
    startBlock: number;
  };
  aura?: {
    address: string;
    startBlock: number;
    voterProxy: string;
  };
  lpt?: string;
  startBlock: number;
  tokens: TokenConfig[];
}

// Pool State
export interface PoolState {
  supply: BigDecimal;
  supplyBreakdown: BalanceOutput[];
  apr: AprOutput[];
  usdPrices: BigDecimal[];
  tokenToSupplyRatios: BigDecimal[];
  // ethPrice: BigDecimal;
}
