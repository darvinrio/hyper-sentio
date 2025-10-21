import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { PointInfo } from "@swell-network/swentio-utils/dist/shared/types.js";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  vaultType: vaultType;
  decimals: number;
  vaultAddress: string;
  accountantAddress: string;
  underlyingAddress: string;
  annualizeApr?: {
    startDate: string;
    initialRate: BigDecimal;
  };
  startBlock: number;
  points: PointInfo[];
  atomicWithdrawal?: {
    queue: string;
    solver: string;
  }; // optional, used for atomic queue processing
}

export type Id =
  | "whlp_999"
  | "lhype_999"
  | "hwhlp_999"
  | "hwusd_1"
  | "hwusd_8453"
  | "hwusd_999"
  | "hwhlp_1"
  | "hwhype_999"
  | "hwhype_999_old"
  | "gwave_999";

// additions here will require additons in processor.ts -> L52
// `const accountantContract =`
export type vaultType = "Veda" | "Nucleus";
