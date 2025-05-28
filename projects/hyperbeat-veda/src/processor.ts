import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import {
  AccountantWithRateProvidersProcessor,
  getAccountantWithRateProvidersContract,
  getAccountantWithRateProvidersContractOnContext,
} from "./types/eth/accountantwithrateproviders.js";
import { EthContext } from "@sentio/sdk/eth";
import { getOldBlock } from "@swell-network/swentio-utils/dist/utils.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const vaultType = "Veda";

AccountantWithRateProvidersProcessor.bind({
  address: config.accountantAddress,
  network: config.network,
  startBlock: config.startBlock,
}).onTimeInterval(
  async (_, ctx) => {
    const { lastUpdateTimestamp, currentIndex, annualizedApr } =
      await getAccountantRates(ctx, config.accountantAddress, config.decimals);

    ctx.eventLogger.emit("yieldAPR", {
      vaultType: vaultType,
      vaultName: config.vaultName,
      vaultAddress: config.vaultAddress,
      oracleAddress: config.accountantAddress,
      eventName: "TimeInterval",
      lastUpdatedAt: Number(lastUpdateTimestamp),
      lastApr: annualizedApr,
      lastRate: currentIndex.scaleDown(config.decimals),
    });
  },
  4 * 60,
  4 * 60,
);

async function getAccountantRates(
  ctx: EthContext,
  accountantAddress: string,
  decimals: number,
) {
  const accountantContract = getAccountantWithRateProvidersContract(
    ctx.chainId,
    accountantAddress,
  );
  const currentStatus = await accountantContract.accountantState({
    blockTag: ctx.blockNumber,
  });

  const lastUpdateTimestamp = currentStatus.lastUpdateTimestamp;
  const currentIndex = currentStatus.exchangeRate;

  const lastUpdateBlocks = await getOldBlock(ctx, lastUpdateTimestamp);
  const lastUpdateBlock = lastUpdateBlocks.ethereum;

  const prevStatus = await accountantContract.accountantState({
    blockTag: lastUpdateBlock,
  });
  const prevUpdateTimestamp = prevStatus.lastUpdateTimestamp;
  const prevIndex = prevStatus.exchangeRate;

  const apr = BigDecimal(1).minus(
    currentIndex.scaleDown(decimals).div(prevIndex.scaleDown(decimals)),
  );
  const timeDuration = lastUpdateTimestamp - prevUpdateTimestamp;

  const annualizedApr =
    timeDuration == 0n
      ? BigDecimal(0)
      : apr.div(timeDuration.asBigDecimal()).times(365 * 24 * 60 * 60);

  return {
    lastUpdateTimestamp,
    currentIndex,
    annualizedApr,
  };
}
