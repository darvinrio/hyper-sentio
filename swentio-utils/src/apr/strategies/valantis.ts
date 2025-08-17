import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";
import { getValantisLensContractOnContext } from "../../types/eth/valantislens.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

const VALANTIS_LENS = "0x95e88072c3fe908101a13584d7A0ff87DaDd88f3";

export class ValantisStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    HYPEREVM_TOKEN_ADDRESSES.KHYPE_AMM_LP,
    HYPEREVM_TOKEN_ADDRESSES.WSTHYPE_AMM_LP,
  ];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const RATE_START_BLOCK = 1437868;
    const now = ctx.timestamp;
    const time7DaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const blockNow = await getChainBlockAtTimestamp(ctx, EthChainId.HYPER_EVM);
    const block7dayAgo = await getChainBlockAtTimestamp(
      ctx,
      EthChainId.HYPER_EVM,
      time7DaysAgo,
      RATE_START_BLOCK,
    );
    const valantisLens = getValantisLensContractOnContext(ctx, VALANTIS_LENS);
    const valantisLp = getERC20ContractOnContext(ctx, token);

    const [token1BalanceNow, token1Balance7DaysAgo, supplyNow, supply7DaysAgo] =
      await Promise.all([
        valantisLens.getTotalValueToken1(token, {
          blockTag: blockNow,
        }),
        valantisLens
          .getTotalValueToken1(token, {
            blockTag: block7dayAgo - 1,
          })
          .catch(() => 0n),
        valantisLp.totalSupply({ blockTag: blockNow }),
        valantisLp
          .totalSupply({
            blockTag: block7dayAgo - 1,
          })
          .catch(() => 0n),
      ]);

    const rateNow = token1BalanceNow.scaleDown(18).div(supplyNow.scaleDown(18));
    const rate7DaysAgo = token1Balance7DaysAgo
      .scaleDown(18)
      .div(supply7DaysAgo.scaleDown(18));
    const rateDiv = rateNow.div(rate7DaysAgo);
    const rateDiff = rateDiv.minus(1);

    const timeDiff = (now.getTime() - time7DaysAgo.getTime()) / 1000;
    if (timeDiff === 0) {
      ctx.eventLogger.emit("aprError", {
        severity: LogLevel.WARNING,
        error: "timeDiff is 0",
        metadata: JSON.stringify({
          rateNow,
          rate7DaysAgo,
          blockNow,
          block7dayAgo,
        }),
      });
      return BigDecimal(0);
    }

    const apr = rateDiff
      .times(365)
      .times(100)
      .div(timeDiff / (60 * 60 * 24));

    return apr;
  }
}
