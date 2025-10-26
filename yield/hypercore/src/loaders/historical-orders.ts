/**
 * Historical orders loader functions
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./api-client.js";
import {
  HistoricalOrder,
  OrderSide,
  OrderStatus,
} from "../core_types/index.js";
import { EthContext } from "@sentio/sdk/eth";

/**
 * Raw API response interface for historical orders
 */
interface HistoricalOrderApiResponse {
  coin: string;
  side: string;
  limitPx: number;
  sz: number;
  oid: number;
  timestamp: number;
  triggerCondition: string;
  isTrigger: boolean;
  triggerPx: number;
  isPositionTpsl: boolean;
  reduceOnly: boolean;
  orderType: string;
  origSz: number;
  tif: string;
  cloid?: string | null;
  status: string;
  statusTimestamp: number;
}

/**
 * Fetch historical orders JSON data from the Hyperliquid API
 */
export async function getHistoricalOrdersJson(
  address: string,
  options: ApiRequestOptions = {},
): Promise<HistoricalOrderApiResponse[]> {
  return await HyperliquidApiClient.loadData<HistoricalOrderApiResponse>(
    "historicalOrders",
    address,
    {},
    options,
  );
}

/**
 * Parse raw API response to HistoricalOrder type
 */
function parseHistoricalOrder(
  order: HistoricalOrderApiResponse,
): HistoricalOrder | null {
  try {
    // Validate required OrderSide
    const side = order.side?.toLowerCase();
    if (side !== "b" && side !== "a") {
      console.warn(
        `Invalid order side: ${order.side} in order ${JSON.stringify(order)}`,
      );
      return null;
    }

    // Validate OrderStatus
    const validStatuses = Object.values(OrderStatus);
    if (!validStatuses.includes(order.status as OrderStatus)) {
      console.warn(`Invalid order status: ${order.status}`);
      return null;
    }

    return {
      name: "HistoricalOrder",
      coin: order.coin,
      side: side as OrderSide,
      limitPx: Number(order.limitPx),
      sz: Number(order.sz),
      oid: Number(order.oid),
      timestamp: Number(order.timestamp),
      triggerCondition: order.triggerCondition,
      isTrigger: Boolean(order.isTrigger),
      triggerPx: Number(order.triggerPx),
      isPositionTpsl: Boolean(order.isPositionTpsl),
      reduceOnly: Boolean(order.reduceOnly),
      orderType: order.orderType,
      origSz: Number(order.origSz),
      tif: order.tif,
      cloid: order.cloid || null,
      status: order.status as OrderStatus,
      statusTimestamp: Number(order.statusTimestamp),
    };
  } catch (error) {
    console.error("Error parsing HistoricalOrder:", error, order);
    return null;
  }
}

/**
 * Fetch historical orders and parse to TypeScript types
 */
export async function getHistoricalOrders(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<HistoricalOrder[]> {
  const rawOrders = await getHistoricalOrdersJson(address, options);

  if (!rawOrders || rawOrders.length === 0) {
    console.warn(`No historical orders found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "historicalOrders",
      address: address,
      message: "No historical orders found",
    });
    return [];
  }

  const parsedOrders: HistoricalOrder[] = [];

  for (const order of rawOrders) {
    const parsed = parseHistoricalOrder(order);
    if (parsed) {
      parsedOrders.push(parsed);
    }
  }

  console.log(
    `Parsed ${parsedOrders.length} historical orders for address ${address}`,
  );
  return parsedOrders;
}
