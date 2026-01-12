import { DelegatorRewards } from "./coreTypes/delegatorRewards.js";
import { UpdateLeverage } from "./coreTypes/explorer.js";
import { PortfolioSnapshot } from "./coreTypes/portfolio.js";
import { TimeInterval } from "./coreTypes/timeInterval.js";
import { TWAP } from "./coreTypes/twap.js";
import { UserFill } from "./coreTypes/userFills.js";
import { UserFunding } from "./coreTypes/userFunding.js";
import { Tx } from "./coreTypes/userledgerUpdates.js";

export type Id =
  | "dnhype_spot_999c"
  | "dnhype_short_999c"
  | "dnpump_short_999c"
  | "dnpump_spot_999c"
  | "dnhype_spot_new_999c"
  | "dnhype_short_new_999c"
  | "dnpump_short_new_999c"
  | "dnpump_spot_new_999c"
  | "hbusdt_deposit_999c"
  | "hbusdt_deposit2_999c"
  | "hbusdt_spot1_999c"
  | "hbusdt_spot2_999c"
  | "hbhype_spot_999c"
  | "hbhype_stake_999c"
  | "hbusdc_spot_999c"
  | "lsthype_short_999c"
  | "lsthype_spot_999c"
  | "hbhype_stake_2_999c";

export interface HyperCoreConfig {
  address: string;
}

export type Updates =
  | UserFill
  | UserFunding
  | TWAP
  | Tx
  | UpdateLeverage
  | DelegatorRewards
  | PortfolioSnapshot
  | TimeInterval;
