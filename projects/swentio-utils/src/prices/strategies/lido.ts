import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { getWstETHContract } from "../../types/eth/wsteth.js";
import { getEthUsdPrice } from "../helpers.js";

export class LidoOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "Lido";
  };
  supportedTokens = [
    MAINNET_TOKEN_ADDRESSES.WSTETH,
    SWELLCHAIN_TOKEN_ADDRESSES.WSTETH,
  ];
  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const ethBlock = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM);
    return (
      await getWstETHContract(
        EthChainId.ETHEREUM,
        MAINNET_TOKEN_ADDRESSES.WSTETH,
      ).stEthPerToken({ blockTag: ethBlock })
    ).scaleDown(18);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const ethRate = await this.getEthExchangeRate(ctx, token);
    const ethUsd = await getEthUsdPrice(ctx);
    return ethRate.multipliedBy(ethUsd);
  }
}
