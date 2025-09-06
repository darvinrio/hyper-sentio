import { configs, MULTICALL } from "./config.js";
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
import { HyDriveLstState } from "./types.js";
import {
  getMultiCallContractOnContext,
  Multicall3,
} from "./types/eth/multicall.js";

const config = configs[deploymentID];
const vaultType = "ERC4626";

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
  // .onEventWithdraw_address_address_address_uint256_uint256(
  //   async (event, ctx) => {
  //     const { assets, shares } = event.args;
  //     // swapped assets and shares in withdraw event (bad logging)
  //     const rate = shares
  //       .scaleDown(config.underlying.decimals)
  //       .div(assets.scaleDown(config.underlying.decimals));
  //     await logRate(ctx, "Withdraw", rate);
  //   },
  // )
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

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vault,
    oracleAddress: config.vault, // No oracle address for ERC20',
    eventName: triggerEvent,
    lastUpdatedAt: rateLastUpdatedAt,
    lastApr: aprSinceInception,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify(aprBreakdown),
    aprTotal: JSON.stringify(aprTotal),
  });

  const promises = [
    ctx.store.upsert(
      new Rate({
        id: "latest",
        timestamp: rateLastUpdatedAt.valueOf(),
        rate: rate,
      }),
    ),
  ];
  if (config.whitelistedAddresses && config.whitelistedAddresses.length > 0) {
    promises.push(
      logBalances(
        ctx,
        {
          usdPrice: underlyingPrice,
          lastRate: rate,
          rateLastUpdatedAt: rateLastUpdatedAt,
          aprSinceInception: aprSinceInception,
          aprBreakdown: aprBreakdown,
          aprTotal: aprTotal,
        },
        triggerEvent,
      ),
    );
  }
  await Promise.all(promises);
}

async function logBalances(
  ctx: StakingVaultContext,
  state: HyDriveLstState,
  triggerEvent: string,
): Promise<void> {
  const multiCall = getMultiCallContractOnContext(ctx, MULTICALL);
  const allCalls: Promise<Multicall3.ResultStructOutput[]>[] = [];

  const calls = config.whitelistedAddresses!.map((address) => {
    return {
      target: config.vault,
      callData: ctx.contract.rawContract.interface.encodeFunctionData(
        "balanceOf",
        [address],
      ),
    };
  });
  allCalls.push(multiCall.callStatic.tryAggregate(true, calls));

  let callOutputs: Multicall3.ResultStructOutput[] = [];
  try {
    callOutputs = (await Promise.all(allCalls)).flat();
  } catch (e) {
    ctx.eventLogger.emit("error", {
      message: "multicall failed",
      error: e,
      block: ctx.blockNumber,
    });
    return;
  }
  const balances: {
    address: string;
    balance: BigDecimal;
  }[] = callOutputs.map((call, idx) => {
    if (call.success) {
      const decoded = ctx.contract.rawContract.interface.decodeFunctionResult(
        "balanceOf",
        call.returnData,
      );
      return {
        address: config.whitelistedAddresses![idx],
        balance: decoded[0].scaleDown(config.underlying.decimals),
      };
    }
    return {
      address: config.whitelistedAddresses![idx],
      balance: BigDecimal(0),
    };
  });

  balances.map((balance, index) => {
    if (balance.balance.eq(0)) {
      return;
    }
    const usdBalance = balance.balance.times(state.usdPrice);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: deploymentID,
      vaultType: vaultType,
      vaultName: config.vaultName,
      vaultAddress: config.vault,
      eventName: triggerEvent,
      account: config.whitelistedAddresses?.[index] || "unknown",
      balance: balance.balance,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(state.rateLastUpdatedAt),
      lastApr: state.aprSinceInception,
      lastRate: state.lastRate,
      aprBreakdown: JSON.stringify(state.aprBreakdown),
      aprTotal: JSON.stringify(state.aprTotal),
    });
  });
}
