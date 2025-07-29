import { EthChainId, EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

import { getRswETHContract } from "./types/eth/rsweth.js";

import {
  BALANCER_HELPERS,
  CURVE_POOLS,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  MAINNET_TOKENS,
  REDSTONE_ORACLES,
  SWELLCHAIN_TOKEN_ADDRESSES,
  UNISWAP_V3_POOLS,
} from "./constants.js";
import {
  getBlock,
  getCurveOraclePrice,
  getEarnAssetUsdPrice,
  getEthPrice,
  getRedstonePrice,
  getSlot0Price,
  getSymbioticExposure,
  getUsdPrice,
} from "./utils.js";
import { getWstETHContract } from "./types/eth/wsteth.js";
import { getWeETHContractOnContext } from "./types/eth/weeth.js";
import { getBalancerRateProviderContractOnContext } from "./types/eth/balancerrateprovider.js";

export async function getPearlExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal> {
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.SWETH,
      MAINNET_TOKEN_ADDRESSES.SWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.MSWETH,
      MAINNET_TOKEN_ADDRESSES.MSWETH,
      MAINNET_TOKEN_ADDRESSES.WSTETH,
      SWELLCHAIN_TOKEN_ADDRESSES.WSTETH,
      MAINNET_TOKEN_ADDRESSES.EZETH,
      MAINNET_TOKEN_ADDRESSES.WEETH,
      MAINNET_TOKEN_ADDRESSES.WETH,
      MAINNET_TOKEN_ADDRESSES.ETH,
      MAINNET_TOKEN_ADDRESSES.MSETH,
    ].includes(token)
  ) {
    return await getEthExchangeRate(ctx, token);
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.WBTC,
    ].includes(token)
  ) {
    return BigDecimal(1);
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.RSWELL].includes(token)) {
    return getEthExchangeRate(ctx, token);
  }

  throw new Error(
    `Unsupported token at getExchangeRate: ${token} (block: ${ctx.blockNumber}, tx: ${ctx.transactionHash})`,
  );
}

export async function getEigenExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal> {
  if (
    [
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
    ].includes(token)
  ) {
    return await getEthExchangeRate(ctx, token);
  }

  throw new Error(
    `Unsupported token at getEigenExchangeRate: ${token} (block: ${ctx.blockNumber}, tx: ${ctx.transactionHash})`,
  );
}

export async function getSymbioticExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal> {
  const blocks = await getBlock(ctx);
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.SWBTC,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWELL,
      MAINNET_TOKEN_ADDRESSES.RSWELL,
    ].includes(token)
  ) {
    const symbioticExposure = await getSymbioticExposure(ctx, token);
    if (symbioticExposure.eq(BigDecimal(0))) {
      return BigDecimal(0);
    }
    const baseAsset = [
      SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.SWBTC,
    ].includes(token)
      ? "BTC"
      : "SWELL";
    const usdPrice = await getUsdPrice(ctx, baseAsset);
    const symbioticRate = symbioticExposure.multipliedBy(usdPrice);
    return symbioticRate;
  }

  throw new Error(
    `Unsupported token at getSymbioticExchangeRate: ${token} (block: ${ctx.blockNumber}, tx: ${ctx.transactionHash})`,
  );
}

export async function getEthExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal> {
  const blocks = await getBlock(ctx);

  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.SWETH,
      MAINNET_TOKEN_ADDRESSES.SWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.MSWETH,
      MAINNET_TOKEN_ADDRESSES.MSWETH,
    ].includes(token)
  ) {
    const mainnetContract = [
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
    ].includes(token)
      ? MAINNET_TOKEN_ADDRESSES.RSWETH
      : MAINNET_TOKEN_ADDRESSES.SWETH;
    return (
      await getRswETHContract(EthChainId.ETHEREUM, mainnetContract).getRate({
        blockTag: blocks.ethereum,
      })
    ).scaleDown(18);
  }
  if ([MAINNET_TOKEN_ADDRESSES.MSETH].includes(token)) {
    return BigDecimal(1).div(
      (await getCurveOraclePrice(ctx, CURVE_POOLS.MSETH_ETH)).scaleDown(18),
    );
  }
  if (
    [
      MAINNET_TOKEN_ADDRESSES.WSTETH,
      SWELLCHAIN_TOKEN_ADDRESSES.WSTETH,
    ].includes(token)
  ) {
    return (
      await getWstETHContract(
        EthChainId.ETHEREUM,
        MAINNET_TOKEN_ADDRESSES.WSTETH,
      ).stEthPerToken({ blockTag: blocks.ethereum })
    ).scaleDown(18);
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
    [SWELLCHAIN_TOKEN_ADDRESSES.WEETH, MAINNET_TOKEN_ADDRESSES.WEETH].includes(
      token,
    )
  ) {
    try {
      return await getRedstonePrice(ctx, REDSTONE_ORACLES.WEETH);
    } catch (e) {
      return (
        await getWeETHContractOnContext(
          ctx,
          MAINNET_TOKEN_ADDRESSES.WEETH,
        ).getRate()
      ).scaleDown(18);
    }
  }
  if (
    [SWELLCHAIN_TOKEN_ADDRESSES.EZETH, MAINNET_TOKEN_ADDRESSES.EZETH].includes(
      token,
    )
  ) {
    try {
      return await getRedstonePrice(ctx, REDSTONE_ORACLES.EZETH);
    } catch (e) {
      return (
        await getBalancerRateProviderContractOnContext(
          ctx,
          BALANCER_HELPERS.EZETH_ORACLE,
        ).getRate()
      ).scaleDown(18);
    }
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.RSETH].includes(token)) {
    return await getRedstonePrice(ctx, REDSTONE_ORACLES.RSETH);
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.PZETH].includes(token)) {
    return await getRedstonePrice(ctx, REDSTONE_ORACLES.PZETH);
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.WBTC,
    ].includes(token)
  ) {
    const btcPrice = await getEthPrice(ctx, "BTC");
    return btcPrice;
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
    const usdPrice = await getUsdExchangeRate(ctx, token);
    const ethPrice = await getUsdPrice(ctx, "ETH");
    return usdPrice.div(ethPrice);
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWELL,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWELL,
      MAINNET_TOKEN_ADDRESSES.SWELL,
      MAINNET_TOKEN_ADDRESSES.RSWELL,
    ].includes(token)
  ) {
    const swellPrice = await getEthPrice(ctx, "SWELL");
    return swellPrice;
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.KING].includes(token)) {
    const ethPrice = await getSlot0Price(
      UNISWAP_V3_POOLS.KING_ETH,
      MAINNET_TOKENS.KING,
      MAINNET_TOKENS.WETH,
      ctx,
    );
    return BigDecimal(ethPrice.toSignificant(6));
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.ENA].includes(token)) {
    const ethPrice = await getSlot0Price(
      UNISWAP_V3_POOLS.ENA_WETH,
      MAINNET_TOKENS.ENA,
      MAINNET_TOKENS.WETH,
      ctx,
    );
    return BigDecimal(ethPrice.toSignificant(6));
  }
  throw new Error(
    `Unsupported token at getEthExchangeRate: ${token} (block: ${ctx.blockNumber}, tx: ${ctx.transactionHash})`,
  );
}

export async function getUsdExchangeRate(
  ctx: EthContext,
  token: string,
): Promise<BigDecimal> {
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.SWETH,
      MAINNET_TOKEN_ADDRESSES.SWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.MSWETH,
      MAINNET_TOKEN_ADDRESSES.MSWETH,
      MAINNET_TOKEN_ADDRESSES.WSTETH,
      SWELLCHAIN_TOKEN_ADDRESSES.WSTETH,
      SWELLCHAIN_TOKEN_ADDRESSES.WEETH,
      MAINNET_TOKEN_ADDRESSES.WEETH,
      SWELLCHAIN_TOKEN_ADDRESSES.EZETH,
      MAINNET_TOKEN_ADDRESSES.EZETH,
      SWELLCHAIN_TOKEN_ADDRESSES.RSETH,
      SWELLCHAIN_TOKEN_ADDRESSES.PZETH,
      SWELLCHAIN_TOKEN_ADDRESSES.KING,
      SWELLCHAIN_TOKEN_ADDRESSES.ENA,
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
    const ETHPrice = await getUsdPrice(ctx, "ETH");
    const ethExchangeRate = await getEthExchangeRate(ctx, token);
    return ETHPrice.multipliedBy(ethExchangeRate);
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.RUSDC].includes(token)) {
    // euler uses a fixed rate oracle 0x88CD96EA3f33e9E3Cdcd81B2051924933F677f9e, we will use USDC
    return await getRedstonePrice(
      ctx,
      REDSTONE_ORACLES.USDC,
      EthChainId.SWELL_MAINNET,
    );
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.USDT0].includes(token)) {
    return await getRedstonePrice(
      ctx,
      REDSTONE_ORACLES.USDT,
      EthChainId.SWELL_MAINNET,
    );
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.USDE].includes(token)) {
    return await getRedstonePrice(ctx, REDSTONE_ORACLES.USDE);
  }
  if ([HYPEREVM_TOKEN_ADDRESSES.USDE].includes(token)) {
    return await getRedstonePrice(
      ctx,
      REDSTONE_ORACLES.HYPEREVM_USDE,
      EthChainId.HYPER_EVM,
    );
  }
  if ([SWELLCHAIN_TOKEN_ADDRESSES.SUSDE].includes(token)) {
    return await getRedstonePrice(ctx, REDSTONE_ORACLES.SUSDE);
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.SWBTC,
      MAINNET_TOKEN_ADDRESSES.WBTC,
    ].includes(token)
  ) {
    const btcPrice = await getUsdPrice(ctx, "BTC");
    return btcPrice;
  }
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.SWELL,
      SWELLCHAIN_TOKEN_ADDRESSES.RSWELL,
    ].includes(token)
  ) {
    const swellPrice = await getUsdPrice(ctx, "SWELL");
    return swellPrice;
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
  throw new Error(
    `Unsupported token at getUsdExchangeRate: ${token} (block: ${ctx.blockNumber}, tx: ${ctx.transactionHash})`,
  );
}
