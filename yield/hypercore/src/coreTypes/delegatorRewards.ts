/**
 * Delegator rewards types for hypercore
 */

export interface DelegatorRewards {
  /** Model name */
  readonly name: "DelegatorRewards";
  /** Timestamp in milliseconds */
  time: number;
  /** Source of the reward */
  source: string;
  /** Total reward amount in HYPE */
  totalAmount: number;
}

export class DelegatorRewardsHelper {
  constructor(private rewards: DelegatorRewards) {}

  /** Returns the Date object corresponding to the reward time */
  get datetime(): Date {
    return new Date(this.rewards.time);
  }

  /** Returns the total amount as a number */
  get amount(): number {
    return this.rewards.totalAmount;
  }
}
