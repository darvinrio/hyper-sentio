import { SolanaChainId } from "@sentio/chain";
import { CoinID } from "@sentio/protos";
import { EthChainId } from "@sentio/sdk/eth";

export const GECKP_ID_MAP: Record<
  string,
  {
    symbol: string;
    coingeckoId?: string;
  }
> = {
  HYPE: { symbol: "HYPE" },
  XPL: {
    symbol: "XPL",
    coingeckoId: "plasma",
  },
  USDC: { symbol: "USDC" },
  USDT0: { symbol: "USDT" },
  FARTCOIN: {
    symbol: "FARTCOIN",
    coingeckoId: "fartcoin",
  },
  PUMP: {
    symbol: "PUMP",
    coingeckoId: "pump-fun",
  },
};
