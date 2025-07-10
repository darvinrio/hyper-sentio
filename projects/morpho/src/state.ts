import { BigDecimal } from "@sentio/sdk";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { MorphoAccount, PositionType } from "./schema/schema.js";
import { getMorphoContractOnContext, MorphoContext } from "./types/eth/morpho.js";
import { isNullAddress } from "@sentio/sdk/eth";
import { getAdaptiveCurveIrmContractOnContext } from "./types/eth/adaptivecurveirm.js";
import { AprOutput, MorphoState } from "./types.js";
import { wTaylorCompounded } from "./morphoUtils.js";

const config = configs[deploymentID];

export async function getUserState(
  ctx: MorphoContext,
  protocolStatus: MorphoState,
  accountAddress: string,
): Promise<MorphoAccount> {
  const morphoBlue = getMorphoContractOnContext(ctx, config.vault);
  const { supplyShares, borrowShares, collateral } = await morphoBlue.position(
    config.marketId,
    accountAddress,
  );

  const supplyBalance = supplyShares
    .scaleDown(config.loan.token.decimals + 6)
    .times(protocolStatus.supplyToSharesRatio);
  const loanBalance = borrowShares
    .scaleDown(config.loan.token.decimals + 6)
    .times(protocolStatus.loanToSharesRatio);
  const collateralBalance = collateral.scaleDown(
    config.collateral.token.decimals,
  );

  return new MorphoAccount({
    id: accountAddress,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    supplyBalance: supplyBalance,
    loanBalance: loanBalance,
    collateralBalance: collateralBalance,
  });
}


export async function getProtocolState(
  ctx: MorphoContext,
  triggerEvent: string = "Transfer",
): Promise<MorphoState> {
  const currentTimestamp = ctx.timestamp.getTime();

  const morphoBlue = getMorphoContractOnContext(ctx, config.vault);
  const [marketParams, marketState] = await Promise.all([
    morphoBlue.idToMarketParams(config.marketId),
    morphoBlue.market(config.marketId),
  ]);
  const [
    { loanToken, collateralToken, oracle, irm, lltv },
    {
      totalSupplyAssets,
      totalSupplyShares,
      totalBorrowAssets,
      totalBorrowShares,
      lastUpdate,
      fee,
    },
  ] = [marketParams, marketState];

  const totalBorrow = BigInt(totalBorrowAssets).scaleDown(
    config.loan.token.decimals,
  );
  const totalSupply = BigInt(totalSupplyAssets).scaleDown(
    config.loan.token.decimals,
  );
  const totalCollateral = BigInt(totalSupplyAssets).scaleDown(config.collateral.token.decimals);

  const borrowShares = BigInt(totalBorrowShares).scaleDown(
    config.loan.token.decimals + 6,
  );
  const supplyShares = BigInt(totalSupplyShares).scaleDown(
    config.loan.token.decimals + 6,
  );


  const loanToSharesRatio = totalBorrow.div(borrowShares);
  const supplyToSharesRatio = totalSupply.div(supplyShares);


    let borrowAPY = BigDecimal(0);
    try {
        const borrowRate = !isNullAddress(irm)
        ? await getAdaptiveCurveIrmContractOnContext(ctx, irm).borrowRateView(
            [...marketParams] as any,
            [...marketState] as any,
            )
        : 0n;
        borrowAPY = wTaylorCompounded(borrowRate, BigInt(365 * 24 * 60 * 60))
        .scaleDown(18)
        .times(100);
    } catch (e) {
        console.log("marketParams", marketParams);
        console.log("marketState", marketState);
        console.log("irm", irm);
        throw e;
    }

//   const supplyAprOutput = [
//     {
//       aprId: "supply",
//       apr: apr,
//     },
//   ];
    const supplyAprOutput: AprOutput[] = []
  const borrowAprOutput: AprOutput[] = [
    {
      aprId: "borrow",
      apr: borrowAPY,
    },
  ];

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Collateral,
    supply: totalCollateral,
    supplyBreakdown: JSON.stringify([]),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    apr: JSON.stringify([]),
    // earnAPI
    supplyUsd: totalCollateral,
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Borrow,
    supply: totalBorrow,
    supplyBreakdown: JSON.stringify([]),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    apr: JSON.stringify(borrowAprOutput),
    // earnAPI
    supplyUsd: totalBorrow,
  });

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    sub_protocol_id: PositionType.Supply,
    supply: totalSupply,
    supplyBreakdown: JSON.stringify([]),
    exchangeRate: BigDecimal(1),
    rateLastUpdatedAt: BigInt(currentTimestamp),
    apr: JSON.stringify(supplyAprOutput),
    // earnAPI
    supplyUsd: totalSupply,
  });


  return {
    collateral: totalCollateral,
    supply: totalSupply,
    loan: totalBorrow,
    borrowApr: borrowAPY,
    loanToSharesRatio: loanToSharesRatio,
    supplyToSharesRatio: supplyToSharesRatio,
  }
}