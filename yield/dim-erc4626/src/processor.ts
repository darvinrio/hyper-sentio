import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import {
  StakingVaultContext,
  StakingVaultProcessor,
} from "./types/eth/stakingvault.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { BigDecimal } from "@sentio/sdk";
import { Rate } from "./schema/schema.js";

const config = configs[deploymentID];
StakingVaultProcessor.bind({
  address: config.vault,
  startBlock: config.startBlock,
  network: config.network,
})
  .onEventDeposit_address_address_uint256_uint256(async (event, ctx) => {
    const { assets, shares } = event.args;
    const rate = assets
      .scaleDown(config.underlying.decimals)
      .div(shares.scaleDown(config.underlying.decimals));
    await logRate(ctx, "Deposit", rate);
  })
  .onEventWithdraw_address_address_address_uint256_uint256(
    async (event, ctx) => {
      const { assets, shares } = event.args;
      // swapped assets and shares in withdraw event (bad logging)
      const rate = shares
        .scaleDown(config.underlying.decimals)
        .div(assets.scaleDown(config.underlying.decimals));
      await logRate(ctx, "Withdraw", rate);
    },
  )
  .onTimeInterval(
    async (_, ctx) => {
      await logRate(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

async function logRate(
  ctx: StakingVaultContext,
  triggerEvent: string,
  rateOverride?: BigDecimal,
) {
  const now = BigInt(ctx.timestamp.getTime()) / 1000n;
  const decimals = config.underlying.decimals;

  const [supplyRaw, underlyingPrice, underlyingApr] = await Promise.all([
    // ctx.contract.convertToAssets(10n ** BigInt(decimals)),
    ctx.contract.totalSupply(),
    getUsdExchangeRate(ctx, config.underlying),
    getAPR(ctx, config.underlying),
  ]);

  let rate: BigDecimal;
  let rateLastUpdatedAt: BigInt = now;
  if (rateOverride) {
    rate = rateOverride;
  } else {
    const storedRate = await ctx.store.get(Rate, "latest");
    rate = storedRate?.rate ?? BigDecimal(1);
    rateLastUpdatedAt = storedRate?.timestamp ?? now;
  }
  const supply = supplyRaw.scaleDown(decimals);
  const usdSupply = supply.times(underlyingPrice);
  const protocolId = deploymentID;

  const timediff = now - config.aprStartTimestamp;
  const aprSinceInception =
    timediff === 0n
      ? BigDecimal(0)
      : rate
          .minus(1)
          .times(365 * 24 * 3600)
          .div(timediff.asBigDecimal())
          .times(100);
  const aprBreakdown: AprOutput[] = [
    {
      aprType: "SINGLE" as const,
      apr: bigD2Num(underlyingApr),
      aprMetadata: config.underlying.symbol ?? "",
    },
    {
      aprType: "SINGLE" as const,
      apr: bigD2Num(aprSinceInception),
      aprMetadata: protocolId,
    },
  ].filter((item) => item.apr !== 0);
  const aprTotal = sumAprOutputArray(aprBreakdown);

  await ctx.store.upsert(
    new Rate({
      id: "latest",
      timestamp: rateLastUpdatedAt.valueOf(),
      rate: rate,
    }),
  );

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: "ERC4626",
    vaultName: config.vaultName,
    vaultAddress: config.vault,
    oracleAddress: config.vault, // No oracle address for ERC20',
    eventName: triggerEvent,
    lastUpdatedAt: now,
    lastApr: aprSinceInception,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify(aprBreakdown),
    aprTotal: JSON.stringify(aprTotal),
  });
}
