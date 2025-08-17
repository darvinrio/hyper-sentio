import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext } from "@sentio/sdk/eth";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import {
  AprOutput,
  SingleAprOutput,
} from "@swell-network/swentio-utils/dist/apr/types.js";
import { MetaVault } from "./types.js";
import {
  getMorphoContractOnContext,
  MorphoProcessor,
} from "./types/eth/morpho.js";
import { BigDecimal, LogLevel } from "@sentio/sdk";
import { MarketParamsStructOutput } from "./types/eth/adaptivecurveirm.js";
import { wTaylorCompounded } from "./morphoUtils.js";
import { MetaMorphoFactoryProcessor } from "./types/eth/metamorphofactory.js";
import { MorphoState } from "./schema/schema.js";
import {
  getMetaMorphoContractOnContext,
  MetaMorphoProcessorTemplate,
} from "./types/eth/metamorpho.js";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);

const markets: Record<string, MarketParamsStructOutput> = {};
const vaults: Record<string, MetaVault> = {};

MorphoProcessor.bind({
  address: config.morphoBlue,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventCreateMarket(async (event, ctx) => {
    const marketId = event.args.id;
    const marketParams = event.args.marketParams;
    if (assets.includes(marketParams.loanToken)) {
      markets[marketId] = marketParams;
    }
  })
  .onEventAccrueInterest(async (event, ctx) => {
    const marketId = event.args.id;
    const borrowRate = event.args.prevBorrowRate;
    if (!markets.hasOwnProperty(marketId)) {
      return;
    }
    await logMarketRates(ctx, event.name, marketId, borrowRate);
  });

const metaMorphoTemplate =
  new MetaMorphoProcessorTemplate().onEventAccrueInterest(
    async (event, ctx) => {
      const metaVault = vaults[event.address];
      await logVaultRates(ctx, event.name, metaVault);
    },
  );

MetaMorphoFactoryProcessor.bind({
  address: config.metaMorphoFactory,
  network: config.network,
  startBlock: config.startBlock,
}).onEventCreateMetaMorpho(async (event, ctx) => {
  const { metaMorpho, asset, name, symbol } = event.args;
  if (assets.includes(asset)) {
    vaults[metaMorpho] = {
      vault: metaMorpho,
      underlying: config.whitelistedAssets.find(
        (token) => token.address === asset,
      )!,
      startBlock: ctx.blockNumber,
      vaultName: name || symbol || "MetaMorpho Vault",
    };

    metaMorphoTemplate.bind(
      {
        address: metaMorpho,
        startBlock: ctx.blockNumber,
      },
      ctx,
    );
  }
});

async function logMarketRates(
  ctx: EthContext,
  eventName: string,
  marketId: string,
  borrowRate: bigint,
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);

  const morphoBlueContract = getMorphoContractOnContext(ctx, config.morphoBlue);
  const marketState = await morphoBlueContract.market(marketId);
  const {
    totalSupplyAssets,
    totalSupplyShares,
    totalBorrowAssets,
    totalBorrowShares,
    lastUpdate,
    fee,
  } = marketState;

  const loanAsset = config.whitelistedAssets.find(
    (asset) => asset.address === markets[marketId].loanToken,
  );
  if (!loanAsset) {
    return;
  }
  const totalBorrow = BigInt(totalBorrowAssets).scaleDown(loanAsset.decimals);
  const totalSupply = BigInt(totalSupplyAssets).scaleDown(loanAsset.decimals);
  const borrowShares = BigInt(totalBorrowShares).scaleDown(
    loanAsset.decimals + 6,
  );
  const supplyShares = BigInt(totalSupplyShares).scaleDown(
    loanAsset.decimals + 6,
  );

  const loanToSharesRatio = totalBorrow.div(borrowShares);
  const supplyToSharesRatio = totalSupply.div(supplyShares);
  const utilization = borrowShares.div(supplyShares);
  const feeScaled = fee.scaleDown(18);

  const borrowAPY = wTaylorCompounded(borrowRate, BigInt(365 * 24 * 60 * 60))
    .scaleDown(18)
    .times(100);
  const supplyAPY = borrowAPY
    .times(utilization)
    .times(BigDecimal(1).minus(feeScaled));

  const usdPrice = await getUsdExchangeRate(ctx, loanAsset);
  const underlyingApr = await getAPR(ctx, loanAsset);

  const supplyAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE" as const,
      aprMetadata: AprMetaDataId.morpho_supply,
      apr: bigD2Num(supplyAPY),
    },
    {
      aprType: "SINGLE" as const,
      aprMetadata: loanAsset.symbol ?? "",
      apr: bigD2Num(underlyingApr),
    },
  ].filter((item) => item.apr !== 0);
  const borrowAprs: SingleAprOutput[] = [
    {
      aprType: "SINGLE" as const,
      aprMetadata: AprMetaDataId.morpho_borrow,
      apr: bigD2Num(borrowAPY.negated()),
    },
    {
      aprType: "SINGLE" as const,
      aprMetadata: loanAsset.symbol ?? "",
      apr: bigD2Num(underlyingApr.negated()),
    },
  ].filter((item) => item.apr !== 0);

  const vaultName =
    "Morpho " + loanAsset.symbol + " " + marketId.substring(0, 6);
  const protocolId =
    "morpho_" +
    loanAsset.symbol?.toLowerCase() +
    "_" +
    marketId.toLowerCase() +
    "_" +
    ctx.chainId;

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: "MorphoMarket",
    vaultName: vaultName,
    vaultAddress: config.morphoBlue,
    oracleAddress: config.morphoBlue,
    eventName: eventName,
    lastUpdatedAt: Number(now),
    lastApr: supplyAPY,
    lastRate: supplyToSharesRatio,
    supply: totalSupply,
    usdSupply: totalSupply.times(usdPrice),
    aprBreakdown: JSON.stringify(supplyAprs),
    aprTotal: JSON.stringify(sumAprOutputArray(supplyAprs)),

    // Additional fields for Morpho UI
    debt: totalBorrow,
    borrowSharePrice: loanToSharesRatio,
    supplySharePrice: supplyToSharesRatio,
    underlyingSharePrice: BigDecimal(1),
    borrowAprBreakdown: JSON.stringify(borrowAprs),
    borrowAprTotal: JSON.stringify(sumAprOutputArray(borrowAprs)),
  });

  const morphoState = new MorphoState({
    id: marketId,
    updatedAt: now,
    usdPrice: usdPrice,
    loanAsset: loanAsset.address,
    supplyApy: supplyAPY,
    borrowApy: borrowAPY,
    loanToSharesRatio: loanToSharesRatio,
    supplyToSharesRatio: supplyToSharesRatio,
  });
  await ctx.store.upsert(morphoState);
}

async function logVaultRates(
  ctx: EthContext,
  eventName: string,
  metaVault: MetaVault,
): Promise<void> {
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const metaVaultContract = getMetaMorphoContractOnContext(
    ctx,
    metaVault.vault,
  );
  const shareDecimals = BigInt(metaVault.underlying.decimals) + 6n;
  const morphoBlueContract = getMorphoContractOnContext(ctx, config.morphoBlue);
  const [supply, marketsLength, sharesToAssets] = await Promise.all([
    metaVaultContract.totalSupply(),
    metaVaultContract.withdrawQueueLength(),
    metaVaultContract.convertToShares(10n ** shareDecimals),
  ]);

  const currentRate = sharesToAssets.scaleDown(shareDecimals);
  const supplyScaled = supply.scaleDown(metaVault.underlying.decimals);
  if (marketsLength === 0n) {
    return;
  }
  const marketsDetails = await ctx.store.list(MorphoState, [
    { field: "loanAsset", op: "=", value: metaVault.underlying.address },
  ]);
  if (marketsDetails.length === 0) {
    ctx.eventLogger.emit("missing_markets", {
      loanAsset: metaVault.underlying.address,
      vault: JSON.stringify(metaVault.vault),
      vaultName: metaVault.vaultName,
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
          vault: JSON.stringify(metaVault.vault),
          vaultName: metaVault.vaultName,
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
        await morphoBlueContract.position(marketId, metaVault.vault);
      const supplyBalance = supplyShares
        .scaleDown(metaVault.underlying.decimals + 6)
        .times(marketState.supplyToSharesRatio);
      const usdSupply = supplyBalance.times(marketState.usdPrice);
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
    vault: metaVault.vault,
    positions: JSON.stringify(positions),
  });

  const aprBreakdown: AprOutput[] = positions.map((position) => {
    const scaledApr = position.supplyAPY
      .times(position.usdBalance)
      .div(totalUsdSupply);
    return {
      aprType: "SINGLE" as const,
      apr: bigD2Num(scaledApr),
      aprMetadata: position.marketId,
    };
  });
  const aprTotal = sumAprOutputArray(aprBreakdown);

  const vaultName = metaVault.vaultName;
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
    const balanceScaled = balance.scaleDown(metaVault.underlying.decimals);
    const usdBalance = balanceScaled.times(totalUsdSupply).div(supplyScaled);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: "MetaMorpho",
      vaultName: vaultName,
      vaultAddress: metaVault.vault,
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
