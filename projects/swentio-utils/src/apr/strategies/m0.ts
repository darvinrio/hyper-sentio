import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";
import { getM0EarnerRateContract } from "../../types/eth/m0earnerrate.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";

export class M0Strategy implements TokenAPRStrategy {
  private readonly supportedTokens = [HYPEREVM_TOKEN_ADDRESSES.USDHL];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const ethBlock = await getChainBlockAtTimestamp(
      ctx,
      EthChainId.ETHEREUM,
      ctx.timestamp,
      21746305,
    );
    const earnerRateProvider = getM0EarnerRateContract(
      EthChainId.ETHEREUM,
      "0x6b198067E22d3A4e5aB8CeCda41a6Da56DBf5F59",
    );
    const [currentRate, scaling] = await Promise.all([
      earnerRateProvider.rate({ blockTag: ethBlock }),
      earnerRateProvider.ONE({ blockTag: ethBlock }),
    ]);

    const apr = currentRate
      .asBigDecimal()
      .div(scaling.asBigDecimal())
      .times(100);

    console.log(
      `m0: ${JSON.stringify({
        currentRate,
        scaling,
        currentTime: ctx.timestamp.getTime(),
        apr,
      })}`,
    );

    return apr;
  }
}
