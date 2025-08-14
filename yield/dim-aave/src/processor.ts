import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext } from "@sentio/sdk/eth";
import {
  AaveLendingPoolProcessor,
  getAaveLendingPoolContractOnContext,
} from "./types/eth/aavelendingpool.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { AToken } from "./types.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";

const config = configs[deploymentID];
const vaultType = "Aave";

AaveLendingPoolProcessor.bind({
  address: config.lendingPool,
  network: config.network,
  startBlock: config.startBlock,
}).onTimeInterval(
  async (_, ctx) => {
    const activeTokens = config.whitelistedAtokens.filter(
      (aToken) => ctx.blockNumber >= aToken.startBlock,
    );
    const logPromises = activeTokens.map((aToken) => logRates(ctx, aToken));
    await Promise.all(logPromises);
  },
  30, // 30 mins post back fill
  4 * 60,
);

async function logRates(ctx: EthContext, aToken: AToken) {
  const eventName = "TimeInterval";
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const aTokenContract = getERC20ContractOnContext(ctx, aToken.aToken);
  const lendingPoolContract = getAaveLendingPoolContractOnContext(
    ctx,
    config.lendingPool,
  );
  const [supply, usdPrice, reserveData, underlyingApr] = await Promise.all([
    aTokenContract.totalSupply(),
    getUsdExchangeRate(ctx, aToken.underlying),
    lendingPoolContract.getReserveData(aToken.underlying.address),
    getAPR(ctx, aToken.underlying),
  ]);

  const balancePromises = config.whitelistedAddresses
    ? config.whitelistedAddresses.map((address) => {
        return aTokenContract.balanceOf(address);
      })
    : [];
  const balances = await Promise.all(balancePromises);

  const currentRate = reserveData.liquidityIndex.scaleDown(27);
  const supplyApr = reserveData.currentLiquidityRate.scaleDown(27).times(100);
  const usdSupply = supply
    .scaleDown(aToken.underlying.decimals)
    .times(usdPrice);

  const aprBreakdown: AprOutput[] = [
    {
      aprType: "SINGLE" as const,
      apr: bigD2Num(supplyApr),
      aprMetadata: AprMetaDataId.hypurrfi_aave,
    },
    {
      aprType: "SINGLE" as const,
      apr: bigD2Num(underlyingApr),
      aprMetadata: aToken.underlying.symbol ?? "",
    },
  ].filter((item) => item.apr !== 0);
  const aprTotal = sumAprOutputArray(aprBreakdown);

  const vaultName =
    config.protocol + " " + config.prefix + aToken.underlying.symbol;
  const protocolId =
    config.protocol.toLowerCase() +
    "_" +
    (config.prefix + aToken.underlying.symbol).toLowerCase() +
    "_" +
    ctx.chainId;

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: aToken.aToken,
    oracleAddress: config.lendingPool,
    eventName: eventName,
    lastUpdatedAt: Number(now),
    lastApr: supplyApr,
    lastRate: currentRate,
    supply: supply,
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify(aprBreakdown),
    aprTotal: JSON.stringify(aprTotal),
  });

  balances.map((balance, index) => {
    if (balance === 0n) {
      return;
    }
    const balanceScaled = balance.scaleDown(aToken.underlying.decimals);
    const usdBalance = balanceScaled.times(usdPrice);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: vaultName,
      vaultAddress: aToken.aToken,
      eventName: eventName,
      account: config.whitelistedAddresses?.[index] || "unknown",
      balance: balanceScaled,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(now),
      lastRate: currentRate,
      lastApr: supplyApr,
      aprBreakdown: JSON.stringify(aprBreakdown),
      aprTotal: JSON.stringify(aprTotal),
    });
  });
}
