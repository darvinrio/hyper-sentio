import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { ERC20State } from "./types.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getIMarketLensContractOnContext } from "./types/eth/imarketlens.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { SingleAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const currentTimestamp = ctx.timestamp.getTime();

  const market = getIMarketLensContractOnContext(ctx, config.marketLens);

  const [underlyingUsdPrice, underlyingApr, colInfo] = await Promise.all([
    getUsdExchangeRate(ctx, config.collateral),
    getAPR(ctx, config.collateral),
    market.getCollateralAssetQuery(config.marketId, config.collateral.address),
  ]);
  const totalSupply = colInfo.totalSupply.scaleDown(colInfo.decimals);
  // const underlyingUsdPrice = colInfo.price.scaleDown(colInfo.decimals);
  const supplyUsd = totalSupply.times(underlyingUsdPrice);

  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.collateral.address,
      symbol: config.collateral.symbol ?? "",
      native: totalSupply,
      usd: supplyUsd,
    },
  ];
  const apr: SingleAprOutput = {
    aprType: "SINGLE",
    aprMetadata: config.collateral.symbol ?? "",
    apr: bigD2Num(underlyingApr),
  };

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    supply: totalSupply,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprTotal: JSON.stringify(apr),
    aprBreakdown: JSON.stringify([]),
    // earnAPI
    supplyUsd: supplyUsd,
  });

  const protocolState = {
    supply: totalSupply,
    exchangeRate: BigDecimal(1),
    usdPrice: supplyUsd,
    // ethPrice: ethPrice,
  };

  return protocolState;
}
