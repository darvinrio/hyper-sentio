import { BigDecimal } from "@sentio/sdk";
import { getEulerLensContractOnContext } from "./types/eth/eulerlens.js";
import { EthContext } from "@sentio/sdk/eth";

export async function getEulerVaultApy(
  ctx: EthContext,
  vault: string,
  lens: string = "0x189841213ae8DacB2AB40A71082E4D4c47a2458E",
): Promise<BigDecimal> {
  const eulerLens = getEulerLensContractOnContext(ctx, lens);
  const vaultInfo = await eulerLens.getVaultInfoFull(vault);
  const vaultBalance = vaultInfo.totalAssets.scaleDown(vaultInfo.vaultDecimals);

  let supplyAPR = BigDecimal(0);
  let borrowAPR = BigDecimal(0);
  if (vaultInfo.irmInfo) {
    supplyAPR = vaultInfo.irmInfo.interestRateInfo[0].supplyAPY.scaleDown(25);
    borrowAPR = vaultInfo.irmInfo.interestRateInfo[0].borrowAPY.scaleDown(25);
  }

  return supplyAPR;
}
