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
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";

const config = configs[deploymentID];
const vaultType = config.vaultType;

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

async function logRates(ctx: EthContext, eventName: string) {
  const { lastUpdateTimestamp, currentIndex, annualizedApr } =
    await getAccountantRates(ctx, config.accountantAddress, config.decimals);
  const { supply, usdSupply } = await getSupply(ctx, eventName);

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.accountantAddress,
    eventName: eventName,
    lastUpdatedAt: Number(lastUpdateTimestamp),
    lastApr: annualizedApr,
    lastRate: currentIndex.scaleDown(config.decimals),
    supply: supply,
    usdSupply: usdSupply,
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

  const ethProvider = getProvider(EthChainId.ETHEREUM);
  const lastUpdateBlock = await estimateBlockNumberAtDate(
    ethProvider,
    new Date(Number(lastUpdateTimestamp) * 1000),
    21089577,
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

async function getSupply(ctx: EthContext, eventName: string) {
  const vault = getERC20ContractOnContext(ctx, config.vaultAddress);
  const supply = (await vault.totalSupply()).scaleDown(config.decimals);
  const price = await getUsdExchangeRate(ctx, config.underlyingAddress);

  return {
    supply: supply,
    usdSupply: supply.times(price),
  };
}
