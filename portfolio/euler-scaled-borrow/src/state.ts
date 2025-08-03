import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { ERC20State } from "./types.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { BalanceOutput } from "@swell-network/swentio-utils/dist/shared/types.js";
import { SingleAprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { AprMetaDataId } from "@swell-network/swentio-utils/dist/apr/metadata.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { getEulerLensContractOnContext } from "./types/eth/eulerlens.js";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { PositionType } from "./schema/schema.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const currentTimestamp = ctx.timestamp.getTime();

  let lens = config.vaultLens;
  const eulerLens = getEulerLensContractOnContext(ctx, lens);
  const vaultInfo = await eulerLens.getVaultInfoFull(config.debtVaultAddress);
  const vaultBorrows = vaultInfo.totalBorrowed.scaleDown(
    config.debtUnderlying.decimals,
  );

  let supplyAPR = BigDecimal(0);
  let borrowAPR = BigDecimal(0);
  if (
    vaultInfo.irmInfo &&
    !isNullAddress(vaultInfo.irmInfo.interestRateModel)
  ) {
    supplyAPR = vaultInfo.irmInfo.interestRateInfo[0].supplyAPY.scaleDown(25);
    borrowAPR = vaultInfo.irmInfo.interestRateInfo[0].borrowAPY.scaleDown(25);
  }
  const underlyingApr = await getAPR(ctx, config.debtUnderlying);
  const underlyingPrice = await getUsdExchangeRate(ctx, config.debtUnderlying);

  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.debtUnderlying.address,
      symbol: config.debtUnderlying.symbol ?? "",
      native: vaultBorrows,
      usd: vaultBorrows.times(underlyingPrice),
    },
  ];

  const aprs: SingleAprOutput[] = [
    {
      apr: bigD2Num(borrowAPR.negated()),
      aprMetadata: AprMetaDataId.euler_borrow,
      aprType: "SINGLE" as const,
    },
    {
      apr: bigD2Num(underlyingApr.negated()),
      aprMetadata: config.debtUnderlying.symbol ?? "",
      aprType: "SINGLE" as const,
    },
  ].filter((item) => item.apr !== 0);
  const totalApr = sumAprOutputArray(aprs);

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Borrow,
    supply: vaultBorrows,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    aprTotal: JSON.stringify(totalApr),
    aprBreakdown: JSON.stringify(aprs),
    // earnAPI
    supplyUsd: vaultBorrows.times(underlyingPrice),
  });

  const protocolState = {
    supply: vaultBorrows,
    usdPrice: BigDecimal(underlyingPrice),
    // ethPrice: ethPrice,
  };

  return protocolState;
}
