import { BigDecimal } from "@sentio/sdk";
import { EthContext } from "@sentio/sdk/eth";

// The Strategy interface
export interface TokenOracleStrategy {
  canHandle(token: string): boolean;
  getEthExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal>;
  getUsdExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal>;
}
