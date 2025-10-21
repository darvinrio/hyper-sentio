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
import { BigDecimal } from "@sentio/sdk";
import { computeExp } from "../utils/math.utils.js";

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
      const newFromState = updateBalance(ctx, balances, from, token, -value);
      newStates.push(newFromState);
      logOneAddress(ctx, newFromState, marketInfo[0], "TransferFrom");
    }
    if (whitelistedAddresses?.includes(to)) {
      const newToState = updateBalance(ctx, balances, to, token, value);
      newStates.push(newToState);
      logOneAddress(ctx, newToState, marketInfo[0], "TransferTo");
    }
    await ctx.store.upsert(newStates);
  },
  transferFilters,
);

function updateBalance(
  ctx: EthContext,
  balances: PositionState[],
  address: string,
  token: `0x${string}`,
  change: bigint,
): PositionState {
  const id = `${address}_${PositionType.PT}_${token}`;
  const currentBalance = balances.find((b) => b.id === id)?.balance || 0n;
  const newBalance = currentBalance + change;
  return new PositionState({
    id: id,
    address: address,
    token: token,
    type: PositionType.PT,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: newBalance,
  });
}

export function logMultipleAddresses(
  ctx: EthContext,
  positions: PositionState[],
  marketInfo: PendleMarketInfo,
  triggerEvent: string,
) {
  for (const position of positions) {
    logOneAddress(ctx, position, marketInfo, triggerEvent);
  }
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

  const protocolId = `dim-pendlept_${token}`;
  const vaultName = `Pendle PT ${tokenInfo.symbol} ${marketInfo.expiry}`;

  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const balanceScaled = position.balance.scaleDown(tokenInfo.decimals);
  const usdPrice = marketInfo.underlyingUsdPrice;
  const usdBalance = balanceScaled.times(usdPrice);

  const expiry = marketInfo.expiry;
  const impliedRate = marketInfo.impliedRate;
  const underlying = marketInfo.underlying;
  const timeToMaturity = (BigInt(expiry) - now).asBigDecimal();

  const exp_component = impliedRate
    .times(timeToMaturity) // time in seconds
    .div(BigDecimal(365 * 86400)); // use BigDecimal for division to maintain precision
  const denom = computeExp(exp_component);
  const rate = BigDecimal(1).div(denom);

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
    // lastApr: underlyingApr,
    lastRate: rate,
    // aprBreakdown: JSON.stringify(aprBreakdown),
    // aprTotal: JSON.stringify(aprTotal),
  });
}
