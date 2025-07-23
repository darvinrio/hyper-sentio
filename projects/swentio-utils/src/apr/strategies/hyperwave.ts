import { EthContext } from "@sentio/sdk/eth";
import {
  EARN_ACCOUNTANTS,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";
import { getAccountantWithRateProvidersContractOnContext } from "../../types/eth/accountantwithrateproviders.js";

export class HWHLPStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    HYPEREVM_TOKEN_ADDRESSES.HWHLP,
    MAINNET_TOKEN_ADDRESSES.HWHLP,
  ];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const startDate = new Date("2025-06-24");
    const startRate = BigDecimal(1.00273);

    const hwhlp = getAccountantWithRateProvidersContractOnContext(
      ctx,
      EARN_ACCOUNTANTS.HWHLP,
    );
    const currentRate = (await hwhlp.getRate()).scaleDown(6);

    const secondsSinceOrigin = ctx.timestamp.getTime() - startDate.getTime();
    const rateDiffSinceOrigin = currentRate.minus(startRate);

    const aprSinceOrigin =
      secondsSinceOrigin <= 0
        ? BigDecimal(0)
        : rateDiffSinceOrigin
            .times(31536000)
            .times(100)
            .div(secondsSinceOrigin)
            .times(1000); // ns adjustment

    console.log(
      `hwhlp: ${JSON.stringify({
        rateDiffSinceOrigin,
        secondsSinceOrigin,
        currentRate,
        startRate,
        startTime: startDate.getTime(),
        currentTime: ctx.timestamp.getTime(),
        aprSinceOrigin,
      })}`,
    );

    return aprSinceOrigin;
  }
}
