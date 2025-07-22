import { BigDecimal, LogLevel } from "@sentio/sdk";
import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { getRswETHContract } from "../types/eth/rsweth.js";
import {
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
  VAULT_RATE_PROVIDERS,
  EARN_ACCOUNTANTS,
  HYPEREVM_TOKEN_ADDRESSES,
} from "../shared/constants.js";
import { getSUSDEContract } from "../types/eth/susde.js";
import { FallthroughError } from "../shared/error.js";
import { getBalancerRateApr } from "../prices/utils.js";
import { getChainBlockAtTimestamp } from "../shared/utils.js";

export async function getAPR(
  ctx: EthContext,
  token: string,
  decimals: number,
): Promise<BigDecimal> {
  const ethBlock = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM);
  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.SWETH,
      MAINNET_TOKEN_ADDRESSES.SWETH,
      SWELLCHAIN_TOKEN_ADDRESSES.MSWETH,
      MAINNET_TOKEN_ADDRESSES.MSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
    ].includes(token)
  ) {
    const mainnetContract = [
      SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.RSWETH,
      MAINNET_TOKEN_ADDRESSES.SY_RSWETH,
    ].includes(token)
      ? MAINNET_TOKEN_ADDRESSES.RSWETH
      : MAINNET_TOKEN_ADDRESSES.SWETH;

    const rswETH = getRswETHContract(EthChainId.ETHEREUM, mainnetContract);
    const [lastRate, lastTimestamp] = await Promise.all([
      rswETH.getRate({
        blockTag: ethBlock,
      }),
      rswETH.lastRepriceUNIX({
        blockTag: ethBlock,
      }),
    ]);
    const oldBlock = await getChainBlockAtTimestamp(
      ctx,
      EthChainId.ETHEREUM,
      new Date(Number(lastTimestamp) * 1000),
    );
    const [oldRate, oldTimestamp] = await Promise.all([
      rswETH.getRate({
        blockTag: oldBlock - 1,
      }),
      rswETH.lastRepriceUNIX({
        blockTag: oldBlock - 1,
      }),
    ]);

    const rateDiv = lastRate
      .scaleDown(decimals)
      .div(oldRate.scaleDown(decimals));
    const rateDiff = rateDiv.minus(1);
    const timeDiff = (lastTimestamp - oldTimestamp).asBigDecimal(); // seconds
    if (timeDiff.eq(0)) {
      ctx.eventLogger.emit("aprError", {
        severity: LogLevel.WARNING,
        error: "timeDiff is 0",
        metadata: JSON.stringify({
          lastRate,
          lastTimestamp,
          oldRate,
          oldTimestamp,
        }),
      });
      return BigDecimal(0);
    }
    // const apr = rateDiff*(365*100)/(timeDiff/(60*60*24));
    const apr = rateDiff
      .times(365)
      .times(100)
      .div(timeDiff.div(60).div(60).div(24));
    return apr;
  }

  if (
    [SWELLCHAIN_TOKEN_ADDRESSES.EZETH, MAINNET_TOKEN_ADDRESSES.EZETH].includes(
      token,
    )
  ) {
    return await getBalancerRateApr(ctx, VAULT_RATE_PROVIDERS.EZETH, decimals);
  }

  if (
    [SWELLCHAIN_TOKEN_ADDRESSES.PZETH, MAINNET_TOKEN_ADDRESSES.PZETH].includes(
      token,
    )
  ) {
    return await getBalancerRateApr(
      ctx,
      VAULT_RATE_PROVIDERS.PZETH,
      decimals,
      VAULT_RATE_PROVIDERS.PZETH_OLD,
    );
  }

  if (
    [SWELLCHAIN_TOKEN_ADDRESSES.WEETH, MAINNET_TOKEN_ADDRESSES.WEETH].includes(
      token,
    )
  ) {
    return await getBalancerRateApr(
      ctx,
      MAINNET_TOKEN_ADDRESSES.WEETH,
      decimals,
    );
  }

  if (
    [SWELLCHAIN_TOKEN_ADDRESSES.RSETH, MAINNET_TOKEN_ADDRESSES.RSETH].includes(
      token,
    )
  ) {
    return await getBalancerRateApr(ctx, VAULT_RATE_PROVIDERS.RSETH, decimals);
  }

  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.WSTETH,
      MAINNET_TOKEN_ADDRESSES.WSTETH,
    ].includes(token)
  ) {
    return await getBalancerRateApr(ctx, VAULT_RATE_PROVIDERS.WSTETH, decimals);
  }

  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.EARNBTC,
      MAINNET_TOKEN_ADDRESSES.EARNBTC,
    ].includes(token)
  ) {
    return await getBalancerRateApr(ctx, EARN_ACCOUNTANTS.EARNBTC, decimals);
  }

  if (
    [
      SWELLCHAIN_TOKEN_ADDRESSES.EARNETH,
      MAINNET_TOKEN_ADDRESSES.EARNETH,
    ].includes(token)
  ) {
    return await getBalancerRateApr(ctx, EARN_ACCOUNTANTS.EARNETH, decimals);
  }

  if (
    [SWELLCHAIN_TOKEN_ADDRESSES.SUSDE, MAINNET_TOKEN_ADDRESSES.SUSDE].includes(
      token,
    )
  ) {
    const susde = getSUSDEContract(
      EthChainId.ETHEREUM,
      MAINNET_TOKEN_ADDRESSES.SUSDE,
    );
    const [rewardsReceived, totalAssets] = await Promise.all([
      susde.vestingAmount({
        blockTag: ethBlock,
      }),
      susde.totalAssets({
        blockTag: ethBlock,
      }),
    ]);

    const aprBase = rewardsReceived
      .scaleDown(decimals)
      .times(3 * 365 * 100)
      .div(totalAssets.scaleDown(decimals));
    return aprBase;
  }

  if (
    [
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
    ].includes(token)
  ) {
    return BigDecimal(0);
  }

  throw new FallthroughError(ctx, `Unsupported token: : ${token}`, `getApr`);
}
