import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { ERC20State } from "./types.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { SingleAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { EULER_HELPERS } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { getEulerLensContractOnContext } from "./types/eth/eulerlens.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const currentTimestamp = ctx.timestamp.getTime();

  let lens = config.vaultLens;
  const eulerLens = getEulerLensContractOnContext(ctx, lens);
  const vaultInfo = await eulerLens.getVaultInfoFull(config.vaultAddress);
  const vaultSupply = vaultInfo.totalShares.scaleDown(config.vaultDecimals);
  const vaultBalance = vaultInfo.totalAssets.scaleDown(config.vaultDecimals);
  const ratio = vaultSupply.eq(0)
    ? BigDecimal(0)
    : vaultBalance.div(vaultSupply);

  let supplyAPR = BigDecimal(0);
  let borrowAPR = BigDecimal(0);
  if (
    vaultInfo.irmInfo &&
    !isNullAddress(vaultInfo.irmInfo.interestRateModel)
  ) {
    supplyAPR = vaultInfo.irmInfo.interestRateInfo[0].supplyAPY.scaleDown(25);
    borrowAPR = vaultInfo.irmInfo.interestRateInfo[0].borrowAPY.scaleDown(25);
  }
  const underlyingApr = await getAPR(ctx, config.underlying);
  const underlyingPrice = await getUsdExchangeRate(ctx, config.underlying);

  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.underlying.address,
      symbol: config.symbol,
      native: vaultSupply,
      usd: vaultSupply.times(underlyingPrice),
    },
  ];

  const aprs: SingleAprOutput[] = [
    {
      apr: bigD2Num(supplyAPR),
      aprMetadata: AprMetaDataId.euler_supply,
      aprType: "SINGLE" as const,
    },
    {
      apr: bigD2Num(underlyingApr),
      aprMetadata: config.symbol,
      aprType: "SINGLE" as const,
    },
  ].filter((item) => item.apr !== 0);
  const totalApr = sumAprOutputArray(aprs);

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    supply: vaultSupply,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: ratio,
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprTotal: JSON.stringify(totalApr),
    aprBreakdown: JSON.stringify(aprs),
    // earnAPI
    supplyUsd: vaultSupply.times(underlyingPrice),
  });

  const protocolState = {
    supply: vaultSupply,
    exchangeRate: ratio,
    usdPrice: BigDecimal(underlyingPrice),
    // ethPrice: ethPrice,
  };

  return protocolState;
}
