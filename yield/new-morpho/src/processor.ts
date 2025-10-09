import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { MorphoProcessor } from "./types/eth/morpho.js";
import { LogLevel } from "@sentio/sdk";
import { MetaMorphoFactoryProcessor } from "./types/eth/metamorphofactory.js";
import { MetaVault } from "./schema/schema.js";
import { MetaMorphoProcessorTemplate } from "./types/eth/metamorpho.js";
import { checksumAddress } from "viem";
import { logMarketRates } from "./market.js";
import { logVaultRates } from "./vault.js";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);

MorphoProcessor.bind({
  address: config.morphoBlue,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventCreateMarket(async (event, ctx) => {
    const marketId = event.args.id;
    const marketParams = event.args.marketParams;
    await logMarketRates(ctx, event.name, marketId, 0n);
  })
  .onEventAccrueInterest(async (event, ctx) => {
    const marketId = event.args.id;
    const borrowRate = event.args.prevBorrowRate;
    await logMarketRates(ctx, event.name, marketId, borrowRate);
  });
// .onTimeInterval(
//     async (_, ctx) => {
//       // await logAllMarketRates(ctx, "TimeInterval");
//     },
//     4 * 60,
//     4 * 60,
//   );

const metaMorphoTemplate =
  new MetaMorphoProcessorTemplate().onEventAccrueInterest(
    async (event, ctx) => {
      await logVaultRates(
        ctx,
        event.name,
        checksumAddress(ctx.address as `0x${string}`),
      );
    },
  );

MetaMorphoFactoryProcessor.bind({
  address: config.metaMorphoFactory,
  network: config.network,
  startBlock: config.startBlock,
}).onEventCreateMetaMorpho(async (event, ctx) => {
  const { metaMorpho, asset, name, symbol } = event.args;
  if (assets.includes(asset)) {
    const metaMorphoVault = new MetaVault({
      id: metaMorpho,
      vault: metaMorpho,
      underlying: asset,
      vaultName: name || symbol || "MetaMorpho Vault",
    });
    ctx.eventLogger.emit("new_vault", {
      protocol_id: config.protocol,
      vault: metaMorpho,
      underlying: asset,
      vaultName: name || symbol || "MetaMorpho Vault",
      eventName: event.name,
    });
    await ctx.store.upsert(metaMorphoVault);

    metaMorphoTemplate.bind(
      {
        address: metaMorpho,
        startBlock: ctx.blockNumber,
      },
      ctx,
    );
  } else {
    ctx.eventLogger.emit("ignored_vault", {
      protocol_id: config.protocol,
      vault: metaMorpho,
      underlying: asset,
      vaultName: name || symbol || "MetaMorpho Vault",
      eventName: event.name,
      reason: "underlying not in whitelist",
      severity: LogLevel.WARNING,
    });
  }
});
