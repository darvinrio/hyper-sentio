import { EthChainId } from "@sentio/sdk/eth";
import { BytesLike } from "ethers";
import {
  BorrowEvent,
  RepayEvent,
  SupplyCollateralEvent,
  SupplyEvent,
  WithdrawCollateralEvent,
  WithdrawEvent,
} from "./types/eth/morpho.js";
import { TokenConfig } from "@swell-network/swentio-utils/dist/shared/types.js";

export type Id = "felix_hwhlp_usdhl_999";

export interface MorphoConfig {
  network: EthChainId;
  vault: string;
  marketId: BytesLike;
  collateral: TokenConfig;
  supply: TokenConfig;
  loan: TokenConfig;
  startBlock: number;
}

export type MorphoUserEvent =
  | BorrowEvent
  | SupplyEvent
  | WithdrawEvent
  | RepayEvent
  | SupplyCollateralEvent
  | WithdrawCollateralEvent;
