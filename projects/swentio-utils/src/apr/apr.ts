import { EthContext } from "@sentio/sdk/eth";
import { TokenRegistry } from "./registry/TokenRegistry.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";

const tokenRegistry = new TokenRegistry();

export async function getAPR(
  ctx: EthContext,
  token: string,
  decimals: number,
): Promise<BigDecimal> {
  try {
    const strategy = tokenRegistry.getStrategy(ctx, token);
    return await strategy.calculateAPR(ctx, token, decimals);
  } catch (error) {
    ctx.eventLogger.emit("aprError", {
      severity: LogLevel.ERROR,
      error: error.message,
      metadata: JSON.stringify({ token, decimals }),
    });
    throw error;
  }
}
