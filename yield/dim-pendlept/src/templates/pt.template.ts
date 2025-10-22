import {
  ERC20Processor,
  ERC20ProcessorTemplate,
} from "@sentio/sdk/eth/builtin";
import { deploymentID } from "../deployment.js";
import { configs } from "../config.js";
import { PendleMarketInfo, PositionState } from "../schema/schema.js";
import { EthContext } from "@sentio/sdk/eth";
import { checksumAddress } from "viem";
import { updateBalance } from "../utils/balance.util.js";
import { TotalAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { BigDecimal } from "@sentio/sdk";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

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
      { field: "PT", op: "=", value: token },
    ]);
    if (marketInfo.length === 0) {
      console.warn(
        `Market info not found for address ${token}, skipping transfer processing.`,
      );
      return;
    }
    let newStates = [];
    const tokenInfo = config.whitelistedAssets.find(
      (t) => t.address === marketInfo[0].underlying,
    );
    if (!tokenInfo) {
      console.warn(
        `Token info not found for address ${marketInfo[0].underlying}, skipping transfer processing.`,
      );
      return;
    }
    const ptSupply = (
      await getERC20ContractOnContext(ctx, marketInfo[0].PT).totalSupply()
    ).scaleDown(tokenInfo.decimals);

    logPTInfo(ctx, marketInfo[0], "Transfer", ptSupply);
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

export async function logPTInfo(
  ctx: EthContext,
  marketInfo: PendleMarketInfo,
  triggerEvent: string,
  ptSupplyOverride?: BigDecimal,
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

  const protocolId = `dim_pendlept_${marketInfo.name.toLowerCase()}`;
  const vaultName = `Pendle PT ${marketInfo.name.replace("_", " ")}`;

  const supply = ptSupplyOverride ? ptSupplyOverride : marketInfo.ptSupply;
  const usdSupply = supply
    .times(marketInfo.underlyingUsdPrice)
    .times(marketInfo.ptToUnderlyingRate);

  const ptApr = marketInfo.impliedApy * 100;
  const apr: TotalAprOutput = {
    aprType: "SINGLE",
    apr: ptApr,
  };

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: marketInfo.PT,
    oracleAddress: marketInfo.LP,
    eventName: triggerEvent,
    lastUpdatedAt: marketInfo.updatedAt,
    lastApr: ptApr,
    lastRate: marketInfo.lpToUnderlyingRate,
    supply: supply,
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify(apr),
  });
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

  const protocolId = `dim_pendlept_${marketInfo.name.toLowerCase()}`;
  const vaultName = `Pendle PT ${marketInfo.name.replace("_", " ")}`;

  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const balanceScaled = position.balance.scaleDown(tokenInfo.decimals);
  const rate = marketInfo.ptToUnderlyingRate;
  const usdPrice = marketInfo.underlyingUsdPrice;
  const usdBalance = balanceScaled.times(usdPrice).times(rate);

  const ptApr = marketInfo.impliedApy * 100;
  const apr: TotalAprOutput = {
    aprType: "SINGLE",
    apr: ptApr,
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
    lastApr: ptApr,
    lastRate: rate,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify(apr),
  });
}
