import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { TokenOracleStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getRswETHContract } from "../../types/eth/rsweth.js";
import { getEthUsdPrice } from "../helpers.js";

export class SwellEthOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "SwellEth";
  };
  supportedTokens = [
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

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const ethBlock = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM);
    const mainnetContract = [
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
    ].includes(token)
      ? MAINNET_TOKEN_ADDRESSES.RSWETH
      : MAINNET_TOKEN_ADDRESSES.SWETH;
    return (
      await getRswETHContract(EthChainId.ETHEREUM, mainnetContract).getRate({
        blockTag: ethBlock,
      })
    ).scaleDown(18);
  }

  // The USD exchange rate is derived by multiplying the ETH rate by current ETH/USD
  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const ethRate = await this.getEthExchangeRate(ctx, token);
    const ethUsd = await getEthUsdPrice(ctx);
    return ethRate.multipliedBy(ethUsd);
  }
}
