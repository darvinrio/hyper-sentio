import { EthChainId, EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";


import {
  CURVE_POOLS,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../shared/constants.js";
import {
  getCurveOraclePrice,
  getEarnAssetUsdPrice,
  getEthPrice,
  getUsdPrice,
} from "./utils.js";
import { FallthroughError } from "../shared/error.js";
import { getChainBlockAtTimestamp } from "../shared/utils.js";

export async function getEthExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal> {
  const ethBlock = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM);
  if ([MAINNET_TOKEN_ADDRESSES.MSETH].includes(token)) {
    return BigDecimal(1).div(
      (await getCurveOraclePrice(ctx, CURVE_POOLS.MSETH_ETH)).scaleDown(18),
    );
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.WETH,
      SWELLCHAIN_TOKEN_ADDRESSES.ETH,
      MAINNET_TOKEN_ADDRESSES.WETH,
      MAINNET_TOKEN_ADDRESSES.ETH,
    ].includes(token)
  ) {
    return BigDecimal(1);
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.WBTC,
    ].includes(token)
  ) {
    return await getEthPrice(ctx, "BTC");
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.USDE,
      HYPEREVM_TOKEN_ADDRESSES.USDE,
      SWELLCHAIN_TOKEN_ADDRESSES.SUSDE,
      SWELLCHAIN_TOKEN_ADDRESSES.XVELO,
      MAINNET_TOKEN_ADDRESSES.EARNETH,
      SWELLCHAIN_TOKEN_ADDRESSES.EARNETH,
      MAINNET_TOKEN_ADDRESSES.EARNBTC,
      SWELLCHAIN_TOKEN_ADDRESSES.EARNBTC,
      SWELLCHAIN_TOKEN_ADDRESSES.RUSDC,
      SWELLCHAIN_TOKEN_ADDRESSES.USDT0,
    ].includes(token)
  ) {
    const tokenUsdPrice = await getUsdExchangeRate(ctx, token);
    const ethUsdPrice = await getUsdPrice(ctx, "ETH");
    return tokenUsdPrice.div(ethUsdPrice);
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWELL,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWELL,
      MAINNET_TOKEN_ADDRESSES.SWELL,
      MAINNET_TOKEN_ADDRESSES.RSWELL,
    ].includes(token)
  ) {
    return getEthPrice(ctx, "SWELL");
  }
  throw new FallthroughError(
    ctx,
    `Unsupported token: : ${token}`,
    `getEthExchangeRate`,
  );
}

export async function getUsdExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal> {
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.WETH,
      SWELLCHAIN_TOKEN_ADDRESSES.ETH,
      MAINNET_TOKEN_ADDRESSES.WETH,
      MAINNET_TOKEN_ADDRESSES.ETH,
      SWELLCHAIN_TOKEN_ADDRESSES.SWELL,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWELL,
      MAINNET_TOKEN_ADDRESSES.SWELL,
      MAINNET_TOKEN_ADDRESSES.RSWELL,
      MAINNET_TOKEN_ADDRESSES.MSETH,
    ].includes(token)
  ) {
    const ethUsdPrice = await getUsdPrice(ctx, "ETH");
    const tokenEthPrice = await getEthExchangeRate(ctx, token);
    return ethUsdPrice.multipliedBy(tokenEthPrice);
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.WBTC,
    ].includes(token)
  ) {
    return await getUsdPrice(ctx, "BTC");
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWELL,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWELL,
    ].includes(token)
  ) {
    return await getUsdPrice(ctx, "SWELL");
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.XVELO].includes(token)) {
    return await getUsdPrice(ctx, "VELO");
  }
  if (
    [
      MAINNET_TOKEN_ADDRESSES.EARNETH,
      SWELLCHAIN_TOKEN_ADDRESSES.EARNETH,
      MAINNET_TOKEN_ADDRESSES.EARNBTC,
      SWELLCHAIN_TOKEN_ADDRESSES.EARNBTC,
    ].includes(token)
  ) {
    return await getEarnAssetUsdPrice(ctx, token);
  }
  throw new FallthroughError(
    ctx,
    `Unsupported token: ${token}`,
    `getUsdExchangeRate`,
  );
}
