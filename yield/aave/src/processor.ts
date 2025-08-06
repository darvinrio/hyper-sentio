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

const config = configs[deploymentID];
const vaultType = "Aave";

AaveLendingPoolProcessor.bind({
  address: config.lendingPool,
  network: config.network,
  startBlock: config.startBlock,
}).onTimeInterval(
  async (_, ctx) => {
    const activeTokens = config.whitelistedAtokens.filter(
      (aToken) => aToken.startBlock <= ctx.blockNumber,
    );
    await Promise.all(
      activeTokens.map((aToken) => {
        logRates(ctx, aToken);
      }),
    );
  },
  4 * 60,
  4 * 60,
);

async function logRates(ctx: EthContext, aToken: AToken) {
  // const reserveData = event.args;
  const eventName = "TimeInterval";
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const aTokenContract = getERC20ContractOnContext(ctx, aToken.aToken);
  const [supply, usdPrice, reserveData] = await Promise.all([
    aTokenContract.totalSupply(),
    getUsdExchangeRate(ctx, aToken.underlying),
    getAaveLendingPoolContractOnContext(ctx, config.lendingPool).getReserveData(
      aToken.underlying.address,
    ),
  ]);

  const balancePromises = config.whitelistedAddresses?.map((address) =>
    aTokenContract.balanceOf(address),
  );
  const balances = await Promise.all(balancePromises || []);

  const currentRate = reserveData.liquidityIndex.scaleDown(27);
  const supplyApr = reserveData.currentLiquidityRate.scaleDown(27).times(100);
  const usdSupply = supply
    .scaleDown(aToken.underlying.decimals)
    .times(usdPrice);

  const vaultName = config.prefix + aToken.underlying.symbol;
  const protocolId =
    config.protocol.toLowerCase() + "_" + vaultName + "_" + ctx.chainId;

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
  });

  balances.map((balance, index) => {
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
      usdBalance: usdBalance,
      lastUpdatedAt: Number(now),
      lastRate: currentRate,
      lastApr: supplyApr,
    });
  });
}
