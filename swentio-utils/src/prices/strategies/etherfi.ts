import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { getWeETHContract } from "../../types/eth/weeth.js";
import { getEthUsdPrice } from "../helpers.js";

export class EtherFiOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "EtherFi";
  };
  supportedTokens = [
    MAINNET_TOKEN_ADDRESSES.WEETH,
    SWELLCHAIN_TOKEN_ADDRESSES.WEETH,
    HYPEREVM_TOKEN_ADDRESSES.WEETH,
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
      await getWeETHContract(
        EthChainId.ETHEREUM,
        MAINNET_TOKEN_ADDRESSES.WSTETH,
      ).getRate({ blockTag: ethBlock })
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
