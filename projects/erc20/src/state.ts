import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { ERC20State } from "./types.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { oracle } from "@swell-network/swentio-utils";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const [
    supply,
    usdPrice,
    // ethPrice
  ] = await Promise.all([
    await getERC20ContractOnContext(ctx, config.tokenAddress).totalSupply(),
    oracle.getUsdExchangeRate(ctx, config.underlyingAddress),
    // oracle.getEthExchangeRate(ctx, config.underlyingAddress),
  ]);
  const protocolState = {
    supply: supply.scaleDown(config.decimals),
    exchangeRate: BigDecimal(1),
    usdPrice: usdPrice,
    // ethPrice: ethPrice,
  };

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    supply: protocolState.supply,
    usdPrice: protocolState.usdPrice,
    supplyUSD: protocolState.supply.times(protocolState.usdPrice),
    apr: BigDecimal(0),
  });

  return protocolState;
}
