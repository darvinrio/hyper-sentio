import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import {
  getStakingVaultContract,
  StakingVaultContext,
  StakingVaultProcessor,
} from "./types/eth/stakingvault.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { getChainBlockAtTimestamp } from "@swell-network/swentio-utils/dist/shared/utils.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
StakingVaultProcessor.bind({
  address: config.vault,
  startBlock: config.startBlock,
  network: config.network,
})
  .onEventDeposit_address_address_uint256_uint256(async (_, ctx) => {
    logRate(ctx, "Deposit");
  })
  .onEventWithdraw_address_address_address_uint256_uint256(async (_, ctx) => {
    logRate(ctx, "Withdraw");
  })
  .onTimeInterval(
    async (_, ctx) => {
      logRate(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

async function logRate(ctx: StakingVaultContext, triggerEvent: string) {
  const now = BigInt(ctx.timestamp.getTime()) / 1000n;
  const decimals = config.underlying.decimals;

  const [rateRaw, supplyRaw, underlyingPrice, underlyingApr] =
    await Promise.all([
      ctx.contract.convertToAssets(BigInt(10 ** decimals)),
      ctx.contract.totalSupply(),
      getUsdExchangeRate(ctx, config.underlying),
      getAPR(ctx, config.underlying),
    ]);

  const rate = rateRaw.scaleDown(decimals);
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
