import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { ERC20State } from "./types.js";
import { deploymentID } from "./deployment.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { configs } from "./config.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { TotalAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { getYTPrice } from "@swell-network/swentio-utils/dist/pendle/utils.js";

const config = configs[deploymentID].config;

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const underlyingUsdPrice = await getUsdExchangeRate(ctx, config.UNDERLYING);
  const currentTimestamp = ctx.timestamp.getTime();
  const promises = await Promise.all([
    getERC20ContractOnContext(ctx, config.YT).totalSupply(),
    getERC20ContractOnContext(ctx, config.SY).balanceOf(config.YT),
  ]);

  const promisedValues = await Promise.all(promises);
  const [totalSupply, ytSyBalance] = promisedValues.map((value) =>
    value.scaleDown(config.decimals),
  );

  const ytPrice = await getYTPrice(ctx, config);
  const ytSYRatio = ytSyBalance.div(totalSupply);
  const ytUsdPrice = ytPrice.times(underlyingUsdPrice);
  const ytUsdBalance = totalSupply.times(ytUsdPrice);

  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.YT,
      symbol: `YT ${config.symbol}`,
      native: totalSupply,
      usd: ytUsdBalance,
    },
  ];
  const apr: TotalAprOutput[] = [];
  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    supply: totalSupply,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: ytSYRatio,
    rateLastUpdatedAt: BigInt(currentTimestamp),
    apr: JSON.stringify(apr),
    aprBreakdown: JSON.stringify([]),
    // earnAPI
    supplyUsd: ytUsdBalance,
  });

  const protocolState = {
    supply: totalSupply,
    exchangeRate: ytSYRatio,
    usdPrice: ytUsdPrice,
    // ethPrice: ethPrice,
  };

  return protocolState;
}
