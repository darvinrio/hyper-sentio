import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthChainId, EthContext, getProvider } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { estimateBlockNumberAtDate } from "@sentio/sdk/utils";
import {
  getVedaAccountantWithRateProvidersContract,
  VedaAccountantWithRateProvidersProcessor,
} from "./types/eth/vedaaccountantwithrateproviders.js";
import { getNucleusAccountantWithRateProvidersContract } from "./types/eth/nucleusaccountantwithrateproviders.js";
import {
  ERC20Processor,
  getERC20ContractOnContext,
} from "@sentio/sdk/eth/builtin/erc20";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";

const config = configs[deploymentID];
const vaultType = config.vaultType;

const transferFilters = config.whitelistedAddresses?.flatMap((address) => {
  return [
    ERC20Processor.filters.Transfer(null, address),
    ERC20Processor.filters.Transfer(address),
  ];
});

ERC20Processor.bind({
  address: config.vaultAddress,
  network: config.network,
  startBlock: config.startBlock,
}).onEventTransfer(async (event, ctx) => {
  // Filter for whitelisted addresses only
  const affectedAddys = [event.args.from, event.args.to].filter((addy) =>
    config.whitelistedAddresses
      ? config.whitelistedAddresses.includes(addy)
      : false,
  );
  if (affectedAddys.length === 0) {
    return;
  }
  const underlyingPrice =
    config.underlyingAddress &&
    config.underlyingAddress === HYPEREVM_TOKEN_ADDRESSES.WHYPE
      ? await getHypeUsdPrice(ctx)
      : BigDecimal(1);
  await logRates(
    ctx,
    // token.token,
    // underlyingPrice,
    // affectedAddys,
    event.name,
  );
}, transferFilters);

VedaAccountantWithRateProvidersProcessor.bind({
  address: config.accountantAddress,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventExchangeRateUpdated(async (event, ctx) => {
    await logRates(ctx, event.name);
  })
  .onTimeInterval(
    async (_, ctx) => {
      await logRates(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

async function logRates(
  ctx: EthContext,
  eventName: string,
  addys: string[] = config.whitelistedAddresses ?? [],
) {
  const { lastUpdateTimestamp, currentIndex, annualizedApr } =
    await getAccountantRates(ctx, config.accountantAddress, config.decimals);

  const tokenContract = getERC20ContractOnContext(ctx, config.vaultAddress);
  const supply = (await tokenContract.totalSupply()).scaleDown(config.decimals);
  const usdPrice = await getUsdExchangeRate(ctx, config.underlyingAddress);
  const rate = currentIndex.scaleDown(config.decimals);
  const usdSupply = supply.times(rate).times(usdPrice);
  const balancePromises = addys
    ? addys.map((address) => {
        return tokenContract.balanceOf(address);
      })
    : [];
  const balances = await Promise.all(balancePromises);

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: deploymentID,
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.accountantAddress,
    eventName: eventName,
    lastUpdatedAt: Number(lastUpdateTimestamp),
    lastApr: annualizedApr,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),
  });
  balances.map((balance, index) => {
    if (balance === 0n && eventName === "TimeInterval") {
      return;
    }
    const balanceScaled = balance.scaleDown(config.decimals);
    const usdBalance = balanceScaled.times(usdPrice);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: deploymentID,
      vaultType: vaultType,
      vaultName: config.vaultName,
      vaultAddress: config.vaultAddress,
      eventName: eventName,
      account: addys?.[index] || "unknown",
      balance: balanceScaled,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(lastUpdateTimestamp),
      lastApr: annualizedApr,
      lastRate: rate,
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
    });
  });
}

async function getAccountantRates(
  ctx: EthContext,
  accountantAddress: string,
  decimals: number,
) {
  const accountantContract =
    vaultType == "Veda"
      ? getVedaAccountantWithRateProvidersContract(
          ctx.chainId,
          accountantAddress,
        )
      : getNucleusAccountantWithRateProvidersContract(
          ctx.chainId,
          accountantAddress,
        );
  const currentStatus = await accountantContract.accountantState({
    blockTag: ctx.blockNumber,
  });

  const lastUpdateTimestamp = currentStatus.lastUpdateTimestamp;
  const currentIndex = currentStatus.exchangeRate;

  const ethProvider = getProvider(ctx.chainId);
  const lastUpdateBlock = await estimateBlockNumberAtDate(
    ethProvider,
    new Date(Number(lastUpdateTimestamp) * 1000),
    // 21089577,
  );
  if (!lastUpdateBlock) {
    throw new Error("undefined lastUpdateBlock in getAccountantRates");
  }

  let prevUpdateTimestamp = BigInt(ctx.timestamp.getTime()) / 1000n;
  let prevIndex = 10n ** BigInt(decimals);
  let prevStatus = undefined;
  try {
    // trying to catch errors where the accountant is not deployed
    prevStatus = await accountantContract.accountantState({
      blockTag: lastUpdateBlock - 10,
    });
    prevUpdateTimestamp = prevStatus.lastUpdateTimestamp;
    prevIndex = prevStatus.exchangeRate;
  } catch (error) {
    ctx.eventLogger.emit("vedaPrevStatusError", {
      lastUpdateBlock,
      lastUpdateTimestamp,
    });
  }

  const apr = currentIndex
    .scaleDown(decimals)
    .div(prevIndex.scaleDown(decimals))
    .minus(1);
  const timeDuration = lastUpdateTimestamp - prevUpdateTimestamp;

  const annualizedApr =
    timeDuration == 0n
      ? BigDecimal(0)
      : apr
          .div(timeDuration.asBigDecimal())
          .times(365 * 24 * 60 * 60)
          .times(100);

  ctx.eventLogger.emit("vedaAprDebug", {
    currentStatus: JSON.stringify(currentStatus),
    currentIndex,
    lastUpdateTimestamp,
    lastUpdateBlock,
    prevStatus: JSON.stringify(prevStatus ?? {}),
    prevUpdateTimestamp,
    prevIndex,
    apr,
    timeDuration,
    annualizedApr,
  });

  return {
    lastUpdateTimestamp,
    currentIndex,
    annualizedApr,
  };
}
