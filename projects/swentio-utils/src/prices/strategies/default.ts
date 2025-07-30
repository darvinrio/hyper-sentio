import { EthContext } from "@sentio/sdk/eth";
import { FallthroughError } from "../../shared/error.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";

export class DefaultOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "Default";
  };
  canHandle(token: string): boolean {
    // Always returns true as a catch-all
    return true;
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    throw new FallthroughError(
      ctx,
      `Unsupported token for ETH price: ${token}`,
      "getEthExchangeRate",
    );
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    throw new FallthroughError(
      ctx,
      `Unsupported token for USD price: ${token}`,
      "getUsdExchangeRate",
    );
  }
}
