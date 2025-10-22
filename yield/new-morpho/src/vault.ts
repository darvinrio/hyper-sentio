import { EthContext } from "@sentio/sdk/eth";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getMorphoContractOnContext } from "./types/eth/morpho.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { MetaVault, MorphoState } from "./schema/schema.js";
import { getMetaMorphoContractOnContext } from "./types/eth/metamorpho.js";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);

export async function logVaultRates(
  ctx: EthContext,
  eventName: string,
  vaultAddress: string = ctx.address,
): Promise<void> {
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const metaVault = await ctx.store.get(MetaVault, vaultAddress);
  if (!metaVault) {
    console.error("MetaVault not found in store for address", vaultAddress);
    ctx.eventLogger.emit("missing_metavault", {
      vault: vaultAddress,
      severity: LogLevel.ERROR,
    });
    return;
  }
  const metaVaultAddress = vaultAddress;
  const metaVaultName = metaVault.vaultName;
  const underlyingToken = config.whitelistedAssets.find(
    (token) => token.address === metaVault.underlying,
  );
  if (!underlyingToken) {
    console.error(
      "Underlying token not found in config for address",
      metaVault.underlying,
    );
    ctx.eventLogger.emit("missing_underlying", {
      underlying: metaVault.underlying,
      vault: metaVaultAddress,
      vaultName: metaVaultName,
      severity: LogLevel.ERROR,
    });
    return;
  }
  const metaVaultContract = getMetaMorphoContractOnContext(
    ctx,
    metaVaultAddress,
  );
  const shareDecimals = BigInt(underlyingToken.decimals) + 6n;
  const morphoBlueContract = getMorphoContractOnContext(ctx, config.morphoBlue);
  const [supply, marketsLength, sharesToAssets] = await Promise.all([
    metaVaultContract.totalSupply(),
    metaVaultContract.withdrawQueueLength(),
    metaVaultContract.convertToShares(10n ** shareDecimals),
  ]);

  const currentRate = sharesToAssets.scaleDown(shareDecimals);
  const supplyScaled = supply.scaleDown(underlyingToken.decimals);
  if (marketsLength === 0n) {
    return;
  }
  const marketsDetails = await ctx.store.list(MorphoState, [
    { field: "loanAsset", op: "=", value: underlyingToken.address },
  ]);
  if (marketsDetails.length === 0) {
    ctx.eventLogger.emit("missing_markets", {
      loanAsset: underlyingToken.address,
      vault: metaVaultAddress,
      vaultName: metaVaultName,
      severity: LogLevel.ERROR,
    });
    return;
  }
  let totalUsdSupply = BigDecimal(0);
  const positions = await Promise.all(
    Array.from({ length: Number(marketsLength) }).map(async (_, i) => {
      const marketId = await metaVaultContract.withdrawQueue(i);
      const marketState = marketsDetails.find((state) => state.id === marketId);
      if (!marketState) {
        ctx.eventLogger.emit("missing_market_state", {
          marketId: marketId,
          vault: metaVaultAddress,
          vaultName: metaVaultName,
          severity: LogLevel.ERROR,
        });
        return {
          marketId,
          supplyAPY: BigDecimal(0),
          supplyBalance: BigDecimal(0),
          usdBalance: BigDecimal(0),
        };
      }
      const { supplyShares, borrowShares, collateral } =
        await morphoBlueContract.position(marketId, metaVaultAddress);
      const supplyBalance = supplyShares
        .scaleDown(underlyingToken.decimals + 6)
        .times(marketState.supplyToSharesRatio);
      const usdSupply = supplyBalance.times(marketState.loanUsdPrice);
      totalUsdSupply = totalUsdSupply.plus(usdSupply);
      return {
        marketId,
        supplyAPY: marketState.supplyApy,
        supplyBalance: supplyBalance,
        usdBalance: usdSupply,
      };
    }),
  );

  ctx.eventLogger.emit("morpho_positions", {
    protocol_id: config.protocol,
    vault: metaVaultAddress,
    positions: JSON.stringify(positions),
  });

  const aprBreakdown: AprOutput[] = positions.map((position) => {
    const scaledApr = totalUsdSupply.eq(0)
      ? BigDecimal(0)
      : position.supplyAPY.times(position.usdBalance).div(totalUsdSupply);
    return {
      aprType: "SINGLE" as const,
      apr: bigD2Num(scaledApr),
      aprMetadata: position.marketId,
    };
  });
  const aprTotal = sumAprOutputArray(aprBreakdown);

  const vaultName = metaVaultName;
  const protocolId = "morpho_" + vaultName.toLowerCase() + "_" + ctx.chainId;

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: "MetaMorpho",
    vaultName: vaultName,
    vaultAddress: config.morphoBlue,
    oracleAddress: config.morphoBlue,
    eventName: eventName,
    lastUpdatedAt: Number(now),
    lastApr: aprTotal.apr,
    lastRate: currentRate,
    supply: supplyScaled,
    usdSupply: totalUsdSupply,
    aprBreakdown: JSON.stringify(aprBreakdown),
    aprTotal: JSON.stringify(aprTotal),

    // Additional fields for Morpho UI
    supplySharePrice: currentRate,
    underlyingSharePrice: BigDecimal(1),
  });

  const balancePromises = config.whitelistedAddresses
    ? config.whitelistedAddresses.map((address) => {
        return metaVaultContract.balanceOf(address);
      })
    : [];
  const balances = await Promise.all(balancePromises);

  balances.map((balance, index) => {
    if (balance === 0n) {
      return;
    }
    const balanceScaled = balance.scaleDown(underlyingToken.decimals);
    const usdBalance = supplyScaled.eq(0)
      ? BigDecimal(0)
      : balanceScaled.times(totalUsdSupply).div(supplyScaled);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: "MetaMorpho",
      vaultName: vaultName,
      vaultAddress: metaVaultAddress,
      eventName: eventName,
      account: config.whitelistedAddresses?.[index] || "unknown",
      balance: balanceScaled,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(now),
      lastRate: currentRate,
      lastApr: aprTotal.apr,
      aprBreakdown: JSON.stringify(aprBreakdown),
      aprTotal: JSON.stringify(aprTotal),
    });
  });
}
