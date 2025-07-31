import { BigDecimal } from "@sentio/sdk";
import { EthContext } from "@sentio/sdk/eth";
import { getEthExchangeRate, getUsdExchangeRate } from "./price.js";
import {
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
} from "../shared/constants.js";

export async function getEthUsdPrice(ctx: EthContext): Promise<BigDecimal> {
  return getUsdExchangeRate(ctx, MAINNET_TOKEN_ADDRESSES.WETH);
}

export async function getBtcUsdPrice(ctx: EthContext): Promise<BigDecimal> {
  return getUsdExchangeRate(ctx, MAINNET_TOKEN_ADDRESSES.WBTC);
}

export async function getBtcEthPrice(ctx: EthContext): Promise<BigDecimal> {
  return getEthExchangeRate(ctx, MAINNET_TOKEN_ADDRESSES.WBTC);
}

export async function getHypeUsdPrice(ctx: EthContext): Promise<BigDecimal> {
  return getEthExchangeRate(ctx, HYPEREVM_TOKEN_ADDRESSES.WHYPE);
}
