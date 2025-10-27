/**
 * TWAP (Time-Weighted Average Price) types for hypercore
 */
import { OrderSide } from "./common.js";

export enum TwapStatus {
  FINISHED = "finished",
  ACTIVATED = "activated",
  TERMINATED = "terminated",
  ERROR = "error",
}

export interface TWAP {
  /** Model name */
  readonly name: "TWAP";
  /** Timestamp in milliseconds */
  time: number;
  /** Coin symbol */
  coin: string;
  /** User address */
  user: string;
  /** Order side: 'b' for buy, 'a' for sell */
  side: OrderSide;
  /** Order size */
  sz: number;
  /** Executed size */
  executedSz: number;
  /** Executed notional value */
  executedNtl: number;
  /** Duration in minutes */
  minutes: number;
  /** Whether the order is reduce-only */
  reduceOnly: boolean;
  /** Whether the order is randomized */
  randomize: boolean;
  /** Order timestamp */
  timestamp: number;
  /** Order status */
  status: TwapStatus;
  /** TWAP order ID */
  twapId?: number | null;
}

export class TWAPHelper {
  constructor(private twap: TWAP) {}

  /** Returns the Date object corresponding to the TWAP time */
  get datetime(): Date {
    return new Date(this.twap.time);
  }
}
