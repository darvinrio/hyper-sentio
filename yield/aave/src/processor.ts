import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext } from "@sentio/sdk/eth";
import {
  AaveLendingPoolProcessor,
  ReserveDataUpdatedEvent,
} from "./types/eth/aavelendingpool.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

const config = configs[deploymentID];
const vaultType = "Aave";

AaveLendingPoolProcessor.bind({
  address: config.lendingPool,
  network: config.network,
  startBlock: config.startBlock,
}).onEventReserveDataUpdated(
  logRates,
  AaveLendingPoolProcessor.filters.ReserveDataUpdated(config.underlying),
);

async function logRates(event: ReserveDataUpdatedEvent, ctx: EthContext) {
  const reserveData = event.args;
  const eventName = event.name;
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const [supply, usdPrice] = await Promise.all([
    getERC20ContractOnContext(ctx, config.aToken).totalSupply(),
    getUsdExchangeRate(ctx, config.underlying),
  ]);
  const currentRate = reserveData.liquidityIndex.scaleDown(27);
  const supplyApr = reserveData.liquidityRate.scaleDown(27).times(100);
  const usdSupply = supply.scaleDown(config.decimals).times(usdPrice);

  ctx.eventLogger.emit("yieldAPR", {
    vaultType: vaultType,
    vaultName: config.vaultName,
    vaultAddress: config.aToken,
    oracleAddress: config.lendingPool,
    eventName: eventName,
    lastUpdatedAt: Number(now),
    lastApr: supplyApr,
    lastRate: currentRate,
    supply: supply,
    usdSupply: usdSupply,
  });
}
