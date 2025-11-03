export const GECKP_ID_MAP: Record<
  string,
  {
    symbol: string;
    coingeckoId?: string;
  }
> = {
  HYPE: { symbol: "HYPE" },
  ETH: { symbol: "ETH" },
  BTC: { symbol: "BTC" },
  XPL: {
    symbol: "XPL",
    // coingeckoId: "plasma",
  },
  USDC: { symbol: "USDC" },
  USDT0: { symbol: "USDT" },
  FARTCOIN: {
    symbol: "FARTCOIN",
    // coingeckoId: "fartcoin",
  },
  PUMP: {
    symbol: "PUMP",
    // coingeckoId: "pump-fun",
  },
};
