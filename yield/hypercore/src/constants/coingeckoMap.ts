import { SolanaChainId } from "@sentio/chain";
import { CoinID } from "@sentio/protos";
import { EthChainId } from "@sentio/sdk/eth";

export const GECKP_ID_MAP: Record<string, CoinID> = {
  HYPE: { symbol: "HYPE" },
  XPL: {
    symbol: "XPL",
    address: {
      address: "0x405FBc9004D857903bFD6b3357792D71a50726b0",
      chain: "56",
    },
  },
  USDC: { symbol: "USDC" },
  USDT0: { symbol: "USDT" },
  FARTCOIN: {
    symbol: "FARTCOIN",
    address: {
      address: "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump",
      chain: "sol_mainnet",
    },
  },
  PUMP: {
    symbol: "UPUMP",
    address: {
      address: "pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn",
      chain: "sol_mainnet",
    },
  },
};
