import { checksumAddress } from "viem";
import {
  getPendleMarketV3ContractOnContext,
  PendleMarketV3ProcessorTemplate,
} from "../types/eth/pendlemarketv3.js";
import { PendleMarketInfo, PositionState } from "../schema/schema.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { configs } from "../config.js";
import { deploymentID } from "../deployment.js";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { BigDecimal } from "@sentio/sdk";
import { updateBalance } from "../utils/balance.util.js";
import { EthContext } from "@sentio/sdk/eth";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { getPendleAprInternal } from "@swell-network/swentio-utils/dist/pendle/utils.js";
import { TotalAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);
const whitelistedAddresses = config.whitelistedAddresses;
const vaultType = "PendleLP";

const transferFilters = whitelistedAddresses?.flatMap((addr) => [
  ERC20Processor.filters.Transfer(null, addr),
  ERC20Processor.filters.Transfer(addr, null),
]);

// Tracking Market Rate Updates
export const marketTemplate = new PendleMarketV3ProcessorTemplate()
  .onEventTransfer(async (event, ctx) => {
    const { from, to, value } = event.args;
    const balances = await ctx.store.list(PositionState);
    const token = checksumAddress(ctx.address as `0x${string}`);
    const marketInfo = await ctx.store.get(PendleMarketInfo, token);
    if (!marketInfo) {
      console.warn(
        `Market info not found for address ${token}, skipping transfer processing.`,
      );
      return;
    }
    let newStates = [];

    if (whitelistedAddresses?.includes(from)) {
      const newFromState = updateBalance(ctx, balances, from, token, -value);
      newStates.push(newFromState);
      logOneAddress(ctx, newFromState, marketInfo, "TransferFrom");
    }
    if (whitelistedAddresses?.includes(to)) {
      const newToState = updateBalance(ctx, balances, to, token, value);
      newStates.push(newToState);
      logOneAddress(ctx, newToState, marketInfo, "TransferTo");
    }
    await ctx.store.upsert(newStates);
  }, transferFilters)
  .onEventUpdateImpliedRate(async (event, ctx) => {
    const { timestamp, lnLastImpliedRate } = event.args;
    const marketAddress = checksumAddress(ctx.address as `0x${string}`);
    const marketInfo = await ctx.store.get(PendleMarketInfo, marketAddress);
    if (!marketInfo) {
      console.warn(
        `Market info not found for address ${marketAddress}, skipping event processing.`,
      );
      return;
    }
    const expiry = marketInfo.expiry;
    const underlying = marketInfo.underlying;
    const underlyingUsdPrice = await getUsdExchangeRate(ctx, underlying);

    const impliedRate = lnLastImpliedRate.scaleDown(18);

    const timeToExpiry =
      BigInt(expiry) - BigInt(Math.floor(ctx.timestamp.getTime() / 1000));
    const timeToExpiryInYears = Number(timeToExpiry) / (365 * 86400);
    const rt = Math.exp(impliedRate.toNumber() * timeToExpiryInYears);
    const ptToUnderlyingRate = 1 / rt;

    const [supply, lpToUnderlyingRate] = await getPendleLpRate(
      ctx,
      marketInfo,
      ptToUnderlyingRate,
    );

    const [poolAprs, minApiTimestamp] = await getPendleAprInternal(
      ctx,
      marketInfo.LP,
      marketInfo.minApiTimestamp,
      "TimeInterval",
    );
    const { id, baseApy, impliedApy, maxApy, underlyingApy } = poolAprs;

    const storeMarketInfo = new PendleMarketInfo({
      id: marketAddress,
      expiry: expiry,
      SY: marketInfo.SY,
      PT: marketInfo.PT,
      LP: marketAddress,
      decimals: marketInfo.decimals,
      name: marketInfo.name,
      underlying: underlying,
      impliedRate: impliedRate,
      ptSupply: marketInfo.ptSupply,
      lpSupply: supply,
      ptToUnderlyingRate: BigDecimal(ptToUnderlyingRate),
      lpToUnderlyingRate: lpToUnderlyingRate,
      underlyingUsdPrice: underlyingUsdPrice,
      updatedAt: BigInt(ctx.timestamp.getTime() / 1000),
      minApiTimestamp: marketInfo.minApiTimestamp,
      impliedApy: impliedApy,
      baseApy: baseApy,
      maxApy: maxApy,
      underlyingApy: underlyingApy,
    });
    logMarketInfo(ctx, storeMarketInfo, "UpdateImpliedRate");
    await ctx.store.upsert(storeMarketInfo);
  });

export async function logMarketInfo(
  ctx: EthContext,
  marketInfo: PendleMarketInfo,
  triggerEvent: string,
) {
  const tokenInfo = config.whitelistedAssets.find(
    (t) => t.address === marketInfo.underlying,
  );
  if (!tokenInfo) {
    console.warn(
      `Token info not found for address ${marketInfo.underlying}, skipping log.`,
    );
    return;
  }

  const protocolId = `dim_pendlelp_${marketInfo.name.toLowerCase()}`;
  const vaultName = `Pendle LP ${marketInfo.name.replace("_", " ")}`;
  const supply = marketInfo.lpSupply;
  const usdSupply = supply
    .times(marketInfo.underlyingUsdPrice)
    .times(marketInfo.lpToUnderlyingRate);

  const lpApr = marketInfo.maxApy * 100;
  const apr: TotalAprOutput = {
    aprType: "SINGLE",
    apr: lpApr,
  };

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: marketInfo.LP,
    oracleAddress: marketInfo.LP,
    eventName: triggerEvent,
    lastUpdatedAt: marketInfo.updatedAt,
    lastApr: lpApr,
    lastRate: marketInfo.lpToUnderlyingRate,
    supply: supply,
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify(apr),
  });
}

export async function getPendleLpRate(
  ctx: EthContext,
  marketInfo: PendleMarketInfo,
  ptToUnderlying: number,
): Promise<[BigDecimal, BigDecimal]> {
  const underlyingInfo = config.whitelistedAssets.find(
    (t) => t.address === marketInfo.underlying,
  );
  if (!underlyingInfo) {
    throw new Error(
      `Underlying token info not found for address ${marketInfo.underlying}`,
    );
  }
  const pendleMarket = getPendleMarketV3ContractOnContext(ctx, marketInfo.LP);
  const promises = [
    pendleMarket.totalSupply(),
    getERC20ContractOnContext(ctx, marketInfo.SY).balanceOf(marketInfo.LP),
    getERC20ContractOnContext(ctx, marketInfo.PT).balanceOf(marketInfo.LP),
  ];
  const promisedValues = await Promise.all(promises);
  const [rawTotalSupply, rawSyBalance, rawPtBalance] = promisedValues;
  const totalSupply = rawTotalSupply.scaleDown(marketInfo.decimals);
  const syBalance = rawSyBalance.scaleDown(marketInfo.decimals);
  const ptBalance = rawPtBalance.scaleDown(underlyingInfo.decimals);
  const ptPrice = ptToUnderlying;

  const lpToUnderlying = syBalance
    .plus(ptBalance.times(ptPrice))
    .div(totalSupply);

  return [totalSupply, lpToUnderlying];
}

export function logOneAddress(
  ctx: EthContext,
  position: PositionState,
  marketInfo: PendleMarketInfo,
  triggerEvent: string,
) {
  const token = position.token;
  const tokenInfo = config.whitelistedAssets.find(
    (t) => t.address === marketInfo.underlying,
  );
  if (!tokenInfo) {
    console.warn(`Token info not found for address ${token}, skipping log.`);
    return;
  }

  const protocolId = `dim_pendlelp_${marketInfo.name.toLowerCase()}`;
  const vaultName = `Pendle LP ${marketInfo.name.replace("_", " ")}`;

  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const balanceScaled = position.balance.scaleDown(marketInfo.decimals);
  const rate = marketInfo.lpToUnderlyingRate;
  const usdPrice = marketInfo.underlyingUsdPrice;
  const usdBalance = balanceScaled.times(usdPrice).times(rate);

  // const { id, baseApy, impliedApy, maxApy, underlyingApy } = marketInfo;

  const lpApr = marketInfo.maxApy * 100;
  const apr: TotalAprOutput = {
    aprType: "SINGLE",
    apr: lpApr,
  };

  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: token,
    eventName: triggerEvent,
    account: position.address,
    balance: balanceScaled,
    balanceUsd: usdBalance,
    lastUpdatedAt: Number(now),
    lastApr: lpApr,
    lastRate: rate,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify(apr),
  });
}
