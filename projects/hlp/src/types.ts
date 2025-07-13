import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";

export interface VaultConfig {
  network: EthChainId;
  vaultName: string;
  vaultType: vaultType;
  decimals: number;
  vaultAddress: string;
  accountantAddress: string;
  startBlock: number;
  points: PointInfo[];
  atomicWithdrawal?: {
    queue: string;
    solver: string;
  }; // optional, used for atomic queue processing
}

export type Id = "whlp_test" | "lhype" | "hwhlp_999" | "hwhlp_1";

// additions here will require additons in processor.ts -> L52
// `const accountantContract =`
export type vaultType = "Veda" | "Nucleus";

// POINTS (might want to move to swentio-utils)
export interface PointInfo {
  campaignId: string;
  pointId: string;
  pointName: string;
  startTimestamp: bigint;
  endTimestamp: bigint;
  baseRatePerHour: number | BigDecimal;
  multiplier: number;
}

export interface PointOutput {
  campaignId: string;
  pointId: string;
  pointSeconds: bigint;
  pointsEarned: BigDecimal;
  pointSpeed: BigDecimal;
  calcStartTimestamp: bigint;
  calcEndTimestamp: bigint;
}

export interface GroupedPoints {
  pointId: string;
  totalPointsEarned: BigDecimal;
  totalPointSpeed: BigDecimal;
}
