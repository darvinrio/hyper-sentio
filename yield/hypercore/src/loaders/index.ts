/**
 * Hypercore API loaders - TypeScript equivalents of Python loader functions
 *
 * This module provides functions to load data from the Hyperliquid API endpoints
 * and parse them into the corresponding TypeScript types.
 */

// Base API client
export * from "./apiClient.js";

// User fills loaders
export * from "./userFills.js";
export * from "./userFillsByTime.js";

// User funding loaders
export * from "./userFunding.js";

// Delegator rewards loaders
export * from "./delegatorRewards.js";

// Historical orders loaders
export * from "./historicalOrders.js";

// TWAP loaders
export * from "./twap.js";

// User ledger updates loaders (modular)
export * from "./userLedgerUpdates.js";

// Explorer loaders
export * from "./explorer.js";

// Portfolio loaders
export * from "./portfolio.js";

// Re-export types for convenience
export type {
  UserFill,
  UserFunding,
  DelegatorRewards,
  HistoricalOrder,
  TWAP,
  Tx,
  UpdateLeverage,
  PortfolioSnapshot,
  PerpPortfolioSnapshot,
  OrderSide,
  OrderStatus,
  OrderDirection,
  TwapStatus,
} from "../coreTypes/index.js";
