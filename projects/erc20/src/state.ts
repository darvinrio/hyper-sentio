import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { ERC20State } from "./types.js";
import { getAaveLendingPoolContractOnContext } from "./types/eth/aavelendingpool.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";


const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const lendingPool = getAaveLendingPoolContractOnContext(ctx, config.lendingPool)
  return {
    supply: BigDecimal(0),
    exchangeRate: BigDecimal(0),
    ethPrice: BigDecimal(0),
    usdPrice: BigDecimal(0),
  };
}
