import { BigDecimal } from "@sentio/sdk";
import { EthContext } from "@sentio/sdk/eth";
import { getBunniHookOracleContractOnContext } from "./types/eth/bunnihookoracle.js";
import { getUsdPrice } from "@swell-network/swentio-utils/dist/utils.js";

export async function getOBunniPrice(ctx: EthContext): Promise<BigDecimal> {
  const oBunniOracleAddress = "0x0000001cC485ca6D3C966fBcbA7dba6302c45BA9";

  const oBunniOracle = getBunniHookOracleContractOnContext(
    ctx,
    oBunniOracleAddress,
  );
  const priceInEth = await oBunniOracle.getPrice();
  const priceEth = await getUsdPrice(ctx, "ETH");
  const oBunniUsdPrice = priceInEth.scaleDown(18).times(priceEth);

  return oBunniUsdPrice;
}
