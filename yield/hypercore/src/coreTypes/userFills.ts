/**
 * User fills types for hypercore
 */
import { OrderSide } from "./common.js";

export enum OrderDirection {
  OPEN_LONG = "Open Long",
  OPEN_SHORT = "Open Short",
  CLOSE_LONG = "Close Long",
  CLOSE_SHORT = "Close Short",
  SELL = "Sell",
  BUY = "Buy",
  ADL = "Auto-Deleveraging",
  DUST = "Spot Dust Conversion",
}

export interface UserFill {
  /** Model name */
  readonly name: "UserFill";
  /** Coin symbol */
  coin: string;
  /** Price at which the order was filled */
  px: number;
  /** Order size */
  sz: number;
  /** Order side: 'b' for buy, 'a' for sell */
  side: OrderSide;
  /** Timestamp in microseconds */
  time: number;
  /** Starting position before the fill */
  startPosition: number;
  /** Order direction */
  dir: OrderDirection;
  /** Closed PnL from the fill */
  closedPnl: number;
  /** Transaction hash */
  hash: string;
  /** Order ID */
  oid?: number | null;
  /** Whether the fill crossed the spread */
  crossed: boolean;
  /** Fee associated with the fill */
  fee: number;
  /** Trade ID */
  tid: number;
  /** Coin in which the fee was charged */
  feeToken: string;
  /** TWAP order ID, if applicable */
  twapId?: number | null;
}

export class UserFillHelper {
  constructor(private fill: UserFill) {}

  /** Returns the Date object corresponding to the fill time */
  get datetime(): Date {
    return new Date(this.fill.time / 1000);
  }
}
