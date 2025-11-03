/**
 * Historical orders loader functions
 */
import { HyperliquidApiClient, ApiRequestOptions } from "./apiClient.js";
import { HistoricalOrder, OrderSide, OrderStatus } from "../coreTypes/index.js";
import { EthContext } from "@sentio/sdk/eth";
import { LogLevel } from "@sentio/sdk";

/**
 * Raw API response interface for historical orders
 */
interface HistoricalOrderApiResponse {
  order: {
    coin: string;
    side: string;
    limitPx: string;
    sz: string;
    oid: number;
    timestamp: number;
    triggerCondition: string;
    isTrigger: boolean;
    triggerPx: string;
    children: any[];
    isPositionTpsl: boolean;
    reduceOnly: boolean;
    orderType: string;
    origSz: string;
    tif: string;
    cloid?: string | null;
  };
  status: string;
  statusTimestamp: number;
}

/**
 * Fetch historical orders JSON data from the Hyperliquid API
 */
export async function getHistoricalOrdersJson(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<HistoricalOrderApiResponse[]> {
  return await HyperliquidApiClient.loadData<HistoricalOrderApiResponse>(
    ctx,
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
  ctx: EthContext,
  orderResponse: HistoricalOrderApiResponse,
): HistoricalOrder | null {
  try {
    // Validate required OrderSide
    if (!orderResponse.order?.side) {
      console.warn(
        `Missing order side in order ${JSON.stringify(orderResponse)}`,
      );
      ctx.eventLogger.emit("loader_warning", {
        loader: "historicalOrders",
        message: `Missing order side in order ${JSON.stringify(orderResponse)}`,
        severity: LogLevel.WARNING,
      });
      return null;
    }

    const side = orderResponse.order.side.toLowerCase();
    if (side !== "b" && side !== "a") {
      console.warn(
        `Invalid order side: ${orderResponse.order.side} (normalized: ${side}) in order ${JSON.stringify(orderResponse)}`,
      );
      ctx.eventLogger.emit("loader_warning", {
        loader: "historicalOrders",
        message: `Invalid order side: ${orderResponse.order.side} (normalized: ${side}) in order ${JSON.stringify(orderResponse)}`,
        severity: LogLevel.WARNING,
      });
      return null;
    }

    // Validate OrderStatus
    const validStatuses = Object.values(OrderStatus);
    if (!validStatuses.includes(orderResponse.status as OrderStatus)) {
      console.warn(`Invalid order status: ${orderResponse.status}`);
      ctx.eventLogger.emit("loader_warning", {
        loader: "historicalOrders",
        message: `Invalid order status: ${orderResponse.status}`,
        severity: LogLevel.WARNING,
      });
      return null;
    }

    return {
      name: "HistoricalOrder",
      coin: orderResponse.order.coin,
      side: side as OrderSide,
      limitPx: Number(orderResponse.order.limitPx),
      sz: Number(orderResponse.order.sz),
      oid: Number(orderResponse.order.oid),
      timestamp: Number(orderResponse.order.timestamp),
      triggerCondition: orderResponse.order.triggerCondition,
      isTrigger: Boolean(orderResponse.order.isTrigger),
      triggerPx: Number(orderResponse.order.triggerPx),
      isPositionTpsl: Boolean(orderResponse.order.isPositionTpsl),
      reduceOnly: Boolean(orderResponse.order.reduceOnly),
      orderType: orderResponse.order.orderType,
      origSz: Number(orderResponse.order.origSz),
      tif: orderResponse.order.tif,
      cloid: orderResponse.order.cloid || null,
      status: orderResponse.status as OrderStatus,
      statusTimestamp: Number(orderResponse.statusTimestamp),
    };
  } catch (error) {
    console.error("Error parsing HistoricalOrder:", error, orderResponse);
    ctx.eventLogger.emit("loader_error", {
      loader: "historicalOrders",
      message: `Error parsing HistoricalOrder: ${error}`,
      orderResponse: JSON.stringify(orderResponse),
      severity: LogLevel.ERROR,
    });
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
  const rawOrders = await getHistoricalOrdersJson(ctx, address, options);

  if (!rawOrders || rawOrders.length === 0) {
    console.warn(`No historical orders found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "historicalOrders",
      address: address,
      message: "No historical orders found",
      severity: LogLevel.WARNING,
    });
    return [];
  }

  const parsedOrders: HistoricalOrder[] = [];

  for (const order of rawOrders) {
    const parsed = parseHistoricalOrder(ctx, order);
    if (parsed) {
      parsedOrders.push(parsed);
    }
  }

  console.log(
    `Parsed ${parsedOrders.length} historical orders for address ${address}`,
  );
  return parsedOrders;
}
