import { EthContext } from "@sentio/sdk/eth";
import {
  EARN_ACCOUNTANTS,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";
import { getAccountantWithRateProvidersContractOnContext } from "../../types/eth/accountantwithrateproviders.js";

interface HyperWaveConfig {
  accountant: string;
  decimals: number;
  startDate: Date;
  startRate: BigDecimal;
}
export class HWHLPStrategy implements TokenAPRStrategy {
  private readonly tokenToConfig = new Map<string, HyperWaveConfig>([
    [
      HYPEREVM_TOKEN_ADDRESSES.HWHLP,
      {
        accountant: EARN_ACCOUNTANTS.HWHLP,
        decimals: 6,
        startDate: new Date("2025-06-24"),
        startRate: BigDecimal(1.00273),
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.WHLP,
      {
        accountant: EARN_ACCOUNTANTS.WHLP,
        decimals: 6,
        startDate: new Date("2025-06-23"),
        startRate: BigDecimal(1.00),
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.HWHLP,
      {
        accountant: EARN_ACCOUNTANTS.HWHLP,
        decimals: 6,
        startDate: new Date("2025-06-24"),
        startRate: BigDecimal(1.00273),
      },
    ],
    [
      MAINNET_TOKEN_ADDRESSES.HWHYPE,
      {
        accountant: EARN_ACCOUNTANTS.HWHYPE,
        decimals: 18,
        startDate: new Date("2025-08-05"),
        startRate: BigDecimal(1),
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HWHYPE,
      {
        accountant: EARN_ACCOUNTANTS.HWHYPE,
        decimals: 18,
        startDate: new Date("2025-08-05"),
        startRate: BigDecimal(1),
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.LHYPE,
      {
        accountant: EARN_ACCOUNTANTS.LHYPE,
        decimals: 18,
        startDate: new Date("2025-02-22"),
        startRate: BigDecimal(1),
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.HWUSD,
      {
        accountant: EARN_ACCOUNTANTS.HWUSD,
        decimals: 6,
        startDate: new Date("2025-09-25"),
        startRate: BigDecimal(1),
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.VKHYPE,
      {
        accountant: EARN_ACCOUNTANTS.VKHYPE,
        decimals: 18,
        startDate: new Date("2025-07-24"),
        startRate: BigDecimal(1),
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.GWAVE,
      {
        accountant: EARN_ACCOUNTANTS.GWAVE,
        decimals: 18,
        startDate: new Date("2025-10-07"),
        startRate: BigDecimal(1),
      },
    ],
  ]);

  canHandle(token: string): boolean {
    return this.tokenToConfig.has(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const config = this.tokenToConfig.get(token);
    if (!config) {
      throw new Error(`Hyperwave APR config issue at ctx: ${ctx.blockNumber}`);
    }
    const accountant = getAccountantWithRateProvidersContractOnContext(
      ctx,
      config.accountant,
    );
    const currentRate = (await accountant.getRate()).scaleDown(config.decimals);

    const secondsSinceOrigin =
      ctx.timestamp.getTime() - config.startDate.getTime();
    const rateDiffSinceOrigin = currentRate.minus(config.startRate);

    const aprSinceOrigin =
      secondsSinceOrigin <= 0
        ? BigDecimal(0)
        : rateDiffSinceOrigin
            .times(31536000)
            .times(100)
            .div(secondsSinceOrigin)
            .times(1000); // ns adjustment

    return aprSinceOrigin;
  }
}
