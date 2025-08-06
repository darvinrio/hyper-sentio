import { EthChainId } from "@sentio/sdk/eth";

export interface PendleConfig {
  network: EthChainId;
  SY: string;
  PT: string;
  YT: string;
  LP: string;
  UNDERLYING: string;
  startBlock: number;
  expiry: number;
  symbol: string;
  decimals: number;
  underlyingSymbol: string;
  penpie?: {
    proxy: string;
    receiptToken: string;
    startBlock: number;
  };
  equilibria?: {
    proxy: string;
    rewardPool: string;
    startBlock: number;
  };
  minApiTimestamp?: bigint;
}
