/**
 * Historical orders types for hypercore
 */
import { OrderSide } from "./common.js";

export enum OrderStatus {
  OPEN = "open",
  FILLED = "filled",
  CANCELED = "canceled",
  TERMINATED = "terminated",
}

export enum OrderType {
  MARKET = "Market",
  LIMIT = "Limit",
}

export enum TimeInForce {
  GTC = "Gtc",
  FRONTEND_MARKET = "FrontendMarket",
}

export enum TriggerCondition {
  NA = "N/A",
}

export interface HistoricalOrder {
  /** Model name */
  readonly name: "HistoricalOrder";
  /** Coin symbol */
  coin: string;
  /** Order side: 'b' for buy, 'a' for sell */
  side: OrderSide;
  /** Limit price */
  limitPx: number;
  /** Current remaining size */
  sz: number;
  /** Order ID */
  oid: number;
  /** Order creation timestamp */
  timestamp: number;
  /** Trigger condition */
  triggerCondition: string;
  /** Whether it's a trigger order */
  isTrigger: boolean;
  /** Trigger price */
  triggerPx: number;
  /** Whether it's a TP/SL order */
  isPositionTpsl: boolean;
  /** Whether it's reduce-only */
  reduceOnly: boolean;
  /** Order type */
  orderType: string;
  /** Original order size */
  origSz: number;
  /** Time in force */
  tif: string;
  /** Client order ID */
  cloid?: string | null;
  /** Order status */
  status: OrderStatus;
  /** Status update timestamp */
  statusTimestamp: number;
}

export class HistoricalOrderHelper {
  constructor(private order: HistoricalOrder) {}

  /** Convert timestamp to Date object */
  get datetime(): Date {
    return new Date(this.order.timestamp);
  }

  /** Convert status timestamp to Date object */
  get statusDatetime(): Date {
    return new Date(this.order.statusTimestamp);
  }

  /** Check if this is a buy order */
  get isBuy(): boolean {
    return this.order.side === OrderSide.BUY;
  }

  /** Check if this is a sell order */
  get isSell(): boolean {
    return this.order.side === OrderSide.SELL;
  }

  /** Check if the order is completely filled */
  get isFilled(): boolean {
    return this.order.status === OrderStatus.FILLED;
  }

  /** Calculate the filled amount */
  get filledAmount(): number {
    return this.order.origSz - this.order.sz;
  }
}
