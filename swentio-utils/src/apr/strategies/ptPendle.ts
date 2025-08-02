import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { pendleConfigs } from "../../pendle/constants.js";
import { PendleConfig } from "../../pendle/types.js";
import { getPendleApr } from "../../pendle/utils.js";
import { TokenAPRStrategy } from "../types.js";

interface PTConfigMapping {
  config: PendleConfig;
}

export class PtPendleAprStrategy implements TokenAPRStrategy {
  name = () => {
    return "Pendle-PT";
  };
  private readonly ptToConfig = new Map<string, PTConfigMapping>(
    Object.values(pendleConfigs).map((config) => [
      config.PT,
      {
        config: config,
      },
    ]),
  );

  canHandle(token: string): boolean {
    return this.ptToConfig.has(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const { config } = this.ptToConfig.get(token)!;
    const aprs = await getPendleApr(ctx, config, "");
    return BigDecimal(aprs.impliedApy * 100);
  }
}
