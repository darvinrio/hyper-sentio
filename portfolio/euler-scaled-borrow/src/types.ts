import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";
import { Token } from "@uniswap/sdk-core";

export type Id = "euler_frontier_usdc_1" | "euler_frontier_usdt_1";

export interface EulerBorrowConfig {
  network: EthChainId;
  debtVaultAddress: string;
  debtUnderlying: Token;
  debtToken: string;
  pointEarningCollaterals: string[];
  startBlock: number;
  points: PointInfo[];
  vaultLens: string;
  accountLens: string;
  evc: string;
  earnFactory: string;
}

// ERC20 State
export interface ERC20State {
  supply: BigDecimal;
  usdPrice: BigDecimal;
  // ethPrice: BigDecimal;
}
