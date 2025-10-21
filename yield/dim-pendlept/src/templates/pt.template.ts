import {
  ERC20Processor,
  ERC20ProcessorTemplate,
} from "@sentio/sdk/eth/builtin";
import { deploymentID } from "../deployment.js";
import { configs } from "../config.js";
import {
  PendleMarketInfo,
  PositionState,
  PositionType,
} from "../schema/schema.js";
import { EthContext } from "@sentio/sdk/eth";
import { checksumAddress } from "viem";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);
const whitelistedAddresses = config.whitelistedAddresses;
const vaultType = "PendlePT";

const transferFilters = whitelistedAddresses?.flatMap((addr) => [
  ERC20Processor.filters.Transfer(null, addr),
  ERC20Processor.filters.Transfer(addr, null),
]);

export const ptTemplate = new ERC20ProcessorTemplate().onEventTransfer(
  async (event, ctx) => {
    const { from, to, value } = event.args;
    const balances = await ctx.store.list(PositionState);
    const token = checksumAddress(ctx.address as `0x${string}`);
    const marketInfo = await ctx.store.list(PendleMarketInfo, [
      { field: "pt", op: "=", value: token },
    ]);
    const newStates = [];

    if (whitelistedAddresses?.includes(from)) {
      const id = `${from}_${PositionType.PT}_${token}`;
      const currentBalance = balances.find((b) => b.id === id)?.balance || 0n;
      const newBalance = currentBalance - value;
      const newFromState = new PositionState({
        id: id,
        address: from,
        token: token,
        type: PositionType.PT,
        updatedAt: BigInt(ctx.timestamp.getTime()),
        balance: newBalance,
      });
      newStates.push(newFromState);
      logOneAddress(ctx, newFromState, marketInfo[0], "TransferFrom");
    }
    if (whitelistedAddresses?.includes(to)) {
      const id = `${to}_${PositionType.PT}_${token}`;
      const currentBalance = balances.find((b) => b.id === id)?.balance || 0n;
      const newBalance = currentBalance + value;
      const newToState = new PositionState({
        id: id,
        address: to,
        token: token,
        type: PositionType.PT,
        updatedAt: BigInt(ctx.timestamp.getTime()),
        balance: newBalance,
      });
      newStates.push(newToState);
      logOneAddress(ctx, newToState, marketInfo[0], "TransferTo");
    }
    ctx.store.upsert(newStates);
  },
  transferFilters,
);

export async function logOneAddress(
  ctx: EthContext,
  position: PositionState,
  marketInfo: PendleMarketInfo,
  triggerEvent: string,
) {
  const token = position.token;
  const tokenInfo = config.whitelistedAssets.find((t) => t.address === token);
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  if (!tokenInfo) {
    console.warn(`Token info not found for address ${token}, skipping log.`);
    return;
  }
  const balanceScaled = position.balance.scaleDown(tokenInfo.decimals);
  const usdPrice = await getUsdExchangeRate(ctx, tokenInfo);
  const usdBalance = balanceScaled.times(usdPrice);

  const expiry = marketInfo.expiry;
  const impliedRate = marketInfo.impliedRate;
  const underlying = marketInfo.underlying;
  const timeToMaturity = (BigInt(expiry) - now).asBigDecimal();

  const exp_component = impliedRate
    .times(timeToMaturity) // to seconds
    .div(365 * 86400);
  const denom = BigDecimal(Math.E).exponentiatedBy(exp_component);
  const rate = BigDecimal(1).div(denom);

  const underlyingRate = await getUsdExchangeRate(ctx, underlying);

  ctx.eventLogger.emit("yieldBalance", {
    protocol_id: "protocolId",
    vaultType: vaultType,
    vaultName: "vaultName",
    vaultAddress: token,
    eventName: triggerEvent,
    account: position.address,
    balance: balanceScaled,
    balanceUsd: usdBalance,
    lastUpdatedAt: Number(now),
    // lastApr: underlyingApr,
    lastRate: rate,
    // aprBreakdown: JSON.stringify(aprBreakdown),
    // aprTotal: JSON.stringify(aprTotal),
  });
}
