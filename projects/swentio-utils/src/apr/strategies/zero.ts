import { EthContext } from "@sentio/sdk/eth";
import {
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { TokenAPRStrategy } from "../types.js";

export class ZEROAprStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    SWELLCHAIN_TOKEN_ADDRESSES.ETH,
    MAINNET_TOKEN_ADDRESSES.ETH,
    SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
    MAINNET_TOKEN_ADDRESSES.SWBTC,
    SWELLCHAIN_TOKEN_ADDRESSES.WETH,
    MAINNET_TOKEN_ADDRESSES.WETH,
    // SWELLCHAIN_TOKEN_ADDRESSES.WBTC,
    MAINNET_TOKEN_ADDRESSES.WBTC,
    SWELLCHAIN_TOKEN_ADDRESSES.USDE,
    MAINNET_TOKEN_ADDRESSES.USDE,
    HYPEREVM_TOKEN_ADDRESSES.USDE,
    SWELLCHAIN_TOKEN_ADDRESSES.SWELL,
    MAINNET_TOKEN_ADDRESSES.SWELL,
  ];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    return BigDecimal(0);
  }
}
