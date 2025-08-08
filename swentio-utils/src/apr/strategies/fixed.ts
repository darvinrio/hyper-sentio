import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { FallthroughError } from "../../shared/error.js";
import { TokenAPRStrategy } from "../types.js";

interface FixedRateConfig {
  value: number | string; // The fixed price (can be string for high precision)
}

export class FixedAPRStrategy implements TokenAPRStrategy {
  name = () => {
    return "FixedRate";
  };
  private readonly tokenToFixed: Map<string, FixedRateConfig> = new Map([
    [
      HYPEREVM_TOKEN_ADDRESSES.KHYPE,
      {
        value: 2,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.WSTHYPE,
      {
        value: 2,
      },
    ],
    // ...add more tokens if needed
  ]);

  canHandle(token: string): boolean {
    return this.tokenToFixed.has(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const fixedConfig = this.tokenToFixed.get(token);
    if (!fixedConfig) {
      throw new FallthroughError(
        ctx,
        `No fixed APR configured for token: ${token}`,
        "fixed rate calculateAPR",
      );
    }
    return BigDecimal(fixedConfig.value);
  }
}
