/**
 * User funding types for hypercore
 */

export interface UserFunding {
  /** Model name */
  readonly name: "UserFunding";
  /** Timestamp in milliseconds */
  time: number;
  /** Transaction hash */
  hash: string;
  /** Type of funding delta */
  delta_type: string;
  /** Coin symbol */
  coin: string;
  /** Funding amount in USDC */
  usdc: number;
  /** User's position size at funding time */
  szi: number;
  /** Funding rate applied */
  fundingRate: number;
  /** Number of samples used to calculate funding */
  nSamples?: number | null;
}

export class UserFundingHelper {
  constructor(private funding: UserFunding) {}

  /** Returns the Date object corresponding to the funding time */
  get datetime(): Date {
    return new Date(this.funding.time);
  }
}
