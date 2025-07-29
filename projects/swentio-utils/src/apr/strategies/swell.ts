import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";
import { getRswETHContract } from "../../types/eth/rsweth.js";

export class SWETHStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
    MAINNET_TOKEN_ADDRESSES.RSWETH,
    SWELLCHAIN_TOKEN_ADDRESSES.SWETH,
    MAINNET_TOKEN_ADDRESSES.SWETH,
    SWELLCHAIN_TOKEN_ADDRESSES.MSWETH,
    MAINNET_TOKEN_ADDRESSES.MSWETH,
    MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
  ];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    // Get the current block for the main chain
    const ethBlock = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM);

    // Determine which contract to use
    const mainnetContract = [
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
    ].includes(token)
      ? MAINNET_TOKEN_ADDRESSES.RSWETH
      : MAINNET_TOKEN_ADDRESSES.SWETH;

    const rswETH = getRswETHContract(EthChainId.ETHEREUM, mainnetContract);

    // Fetch current rates using ethBlock
    const [lastRate, lastTimestamp] = await Promise.all([
      rswETH.getRate({ blockTag: ethBlock }),
      rswETH.lastRepriceUNIX({ blockTag: ethBlock }),
    ]);

    // Calculate the old block based on the timestamp from ethBlock
    const oldBlock = await getChainBlockAtTimestamp(
      ctx,
      EthChainId.ETHEREUM,
      new Date(Number(lastTimestamp) * 1000),
    );

    // Fetch historical rates using the calculated oldBlock
    const [oldRate, oldTimestamp] = await Promise.all([
      rswETH.getRate({ blockTag: oldBlock - 1 }),
      rswETH.lastRepriceUNIX({ blockTag: oldBlock - 1 }),
    ]);

    // Calculate APR based on rate changes
    const rateDiv = lastRate
      .scaleDown(decimals)
      .div(oldRate.scaleDown(decimals));
    const rateDiff = rateDiv.minus(1);
    const timeDiff = (lastTimestamp - oldTimestamp).asBigDecimal();

    if (timeDiff.eq(0)) {
      ctx.eventLogger.emit("aprError", {
        severity: LogLevel.WARNING,
        error: "timeDiff is 0",
        metadata: JSON.stringify({
          lastRate,
          lastTimestamp,
          oldRate,
          oldTimestamp,
          ethBlock,
          oldBlock,
        }),
      });
      return BigDecimal(0);
    }

    const apr = rateDiff
      .times(365)
      .times(100)
      .div(timeDiff.div(60).div(60).div(24));

    return apr;
  }
}
