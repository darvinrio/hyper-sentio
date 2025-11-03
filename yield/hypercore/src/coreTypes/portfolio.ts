/**
 * Portfolio types
 */

/**
 * Portfolio snapshot representing account value and PnL at a specific timestamp
 */
export interface PortfolioSnapshot {
  name: "PortfolioSnapshot";
  time: number;
  accountValue: number;
  pnl: number;
}

/**
 * Perp portfolio snapshot
 */
export interface PerpPortfolioSnapshot {
  name: "PerpPortfolioSnapshot";
  timestamp: number;
  accountValue: number;
  pnl: number;
}
