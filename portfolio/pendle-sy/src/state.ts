import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { ERC20State } from "./types.js";
import { deploymentID } from "./deployment.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { configs } from "./config.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { TotalAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getPendleApr } from "@swell-network/swentio-utils/dist/pendle/utils.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const underlyingUsdPrice = await getUsdExchangeRate(ctx, config.UNDERLYING);
  const currentTimestamp = ctx.timestamp.getTime();
  const promises = await Promise.all([
    getERC20ContractOnContext(ctx, config.SY).totalSupply(),
  ]);

  const promisedValues = await Promise.all(promises);
  const [totalSupply] = promisedValues.map((value) =>
    value.scaleDown(config.decimals),
  );

  const syPrice = BigDecimal(1);
  const syUsdPrice = syPrice.times(underlyingUsdPrice);
  const syUsdBalance = totalSupply.times(syUsdPrice);

  const poolAprs = await getPendleApr(ctx, config.config, triggerEvent);
  const { id, baseApy, impliedApy, maxApy, underlyingApy } = poolAprs;
  ctx.eventLogger.emit("api_apr_log", {
    id,
    baseApy,
    impliedApy,
    maxApy,
    underlyingApy,
  });
  const syApr = underlyingApy * 100;

  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.SY,
      symbol: config.symbol,
      native: totalSupply,
      usd: syUsdBalance,
    },
  ];
  const apr: TotalAprOutput = {
    aprType: "SINGLE",
    apr: syApr,
  };
  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    supply: totalSupply,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: syPrice,
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprTotal: JSON.stringify(apr),
    aprBreakdown: JSON.stringify([]),
    // earnAPI
    supplyUsd: syUsdBalance,
  });

  const protocolState = {
    supply: totalSupply,
    exchangeRate: syPrice,
    usdPrice: syUsdPrice,
    // ethPrice: ethPrice,
  };

  return protocolState;
}
