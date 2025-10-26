/**
 * Explorer types for hypercore
 */

export interface UpdateLeverage {
  /** Model name */
  readonly name: "updateLeverage";
  /** Timestamp in milliseconds */
  time: number;
  /** User address */
  user: string;
  /** Asset ID */
  asset: number;
  /** Whether the position is cross margin */
  isCross: boolean;
  /** Leverage value */
  leverage: number;
  /** Block number */
  block: number;
  /** Transaction hash */
  hash: string;
  /** Error message if any */
  error?: string | null;
}

export class UpdateLeverageHelper {
  constructor(private updateLeverage: UpdateLeverage) {}

  /** Returns the Date object corresponding to the update time */
  get datetime(): Date {
    return new Date(this.updateLeverage.time);
  }
}
