import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { ERC20State } from "./types.js";
import { deploymentID } from "./deployment.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { configs } from "./config.js";
import { getPendleApr, getPTRate, getYTPrice } from "./pendle_utils.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { TotalAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";

const config = configs[deploymentID].config;

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const underlyingUsdPrice = await getUsdExchangeRate(ctx, config.UNDERLYING);
  const currentTimestamp = ctx.timestamp.getTime();
  const promises = await Promise.all([
    getERC20ContractOnContext(ctx, config.YT).totalSupply(),
  ]);

  const promisedValues = await Promise.all(promises);
  const [totalSupply] = promisedValues.map((value) =>
    value.scaleDown(config.decimals),
  );

  const ptPrice = await getPTRate(ctx, config.PT, config.LP, config.expiry);
  const ptUsdPrice = ptPrice.times(underlyingUsdPrice);
  const ptUsdBalance = totalSupply.times(ptUsdPrice);

  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.PT,
      symbol: `PT ${config.symbol}`,
      native: totalSupply,
      usd: ptUsdBalance,
    },
  ];

  const poolAprs = await getPendleApr(ctx, config.LP, triggerEvent);
  const { id, baseApy, impliedApy, maxApy, underlyingApy } = poolAprs;
  ctx.eventLogger.emit("api_apr_log", {
    id,
    baseApy,
    impliedApy,
    maxApy,
    underlyingApy,
  });
  const ptApr = impliedApy * 100;
  const apr: TotalAprOutput = {
    aprType: "SINGLE",
    apr: ptApr,
  };

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    supply: totalSupply,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: ptPrice,
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprTotal: JSON.stringify(apr),
    aprBreakdown: JSON.stringify([]),
    // earnAPI
    supplyUsd: ptUsdBalance,
  });

  const protocolState = {
    supply: totalSupply,
    exchangeRate: ptPrice,
    usdPrice: ptUsdPrice,
    // ethPrice: ethPrice,
  };

  return protocolState;
}
