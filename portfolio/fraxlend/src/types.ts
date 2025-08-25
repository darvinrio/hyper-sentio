import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { TokenConfig } from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id =
  | "hypurr_hwhlp_usdt0_999"
  | "hypurr_hwhlp_usdhl_999"
  | "hypurr_pthwhlp_usdt0_999";

export interface FraxlendConfig {
  network: EthChainId;
  poolAddress: string;
  collateral: TokenConfig;
  // supply and borrow is same token,
  // but we keep them separate for different point configurations
  supply: TokenConfig;
  borrowable: TokenConfig;
  startBlock: number;
}

export interface FraxlendState {
  totalCollateral: BigDecimal;
  totalSupplyAmount: BigDecimal;
  totalBorrowAmount: BigDecimal;
  supplyExchangeRate: BigDecimal;
  borrowExchangeRate: BigDecimal;
}
