import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { AprOutput, BalanceOutput, ERC20State } from "./types.js";
import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { getMorphoContractOnContext } from "./types/eth/morpho.js";
import { getAdaptiveCurveIrmContractOnContext } from "./types/eth/adaptivecurveirm.js";
import { wTaylorCompounded } from "./morphoUtils.js";

const config = configs[deploymentID];

export async function getProtocolState(
  ctx: EthContext,
  triggerEvent: string = "Transfer",
): Promise<ERC20State> {
  const currentTimestamp = ctx.timestamp.getTime();
  const { morphoBlueAddress, marketId } = config;
  const loanDecimals = config.supplyToken.decimals;

  const morphoBlue = getMorphoContractOnContext(ctx, morphoBlueAddress);
  const [marketParams, marketState] = await Promise.all([
    morphoBlue.idToMarketParams(marketId),
    morphoBlue.market(marketId),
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

  const supplySharesScaled = BigInt(totalSupplyShares).scaleDown(
    loanDecimals + 6,
  );
  const borrowSharesScaled = BigInt(totalBorrowShares).scaleDown(
    loanDecimals + 6,
  );
  const totalSupply = BigInt(totalSupplyAssets).scaleDown(loanDecimals);
  const supplyToSharesRatio = totalSupply.div(supplySharesScaled);

  let borrowAPY = BigDecimal(0);
  let supplyAPY = BigDecimal(0);
  const utilization = borrowSharesScaled.div(supplySharesScaled);
  const feeScaled = fee.scaleDown(18);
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
    supplyAPY = borrowAPY
      .times(utilization)
      .times(BigDecimal(1).minus(feeScaled));
  } catch (e) {
    console.log("marketParams", marketParams);
    console.log("marketState", marketState);
    console.log("irm", irm);
    throw e;
  }

  const supplyAprOutput: AprOutput[] = [
    {
      aprId: "supply",
      apr: supplyAPY,
    },
  ];

  // VAULT position
  const { supplyShares, borrowShares, collateral } = await morphoBlue.position(
    marketId,
    config.tokenAddress,
  );
  const supplyBalance = supplyShares
    .scaleDown(loanDecimals + 6)
    .times(supplyToSharesRatio);
  const vaultSupply = await (
    await getERC20ContractOnContext(ctx, config.tokenAddress).totalSupply()
  ).scaleDown(config.decimals);
  const newRatio = supplyBalance.div(vaultSupply);

  const supplyBreakdown: BalanceOutput[] = [
    {
      token: config.supplyToken.address,
      symbol: config.supplyToken.symbol ?? "",
      native: supplyBalance,
      usd: supplyBalance,
    },
  ];

  ctx.eventLogger.emit("protocol_state", {
    triggerEvent,
    // protocol status
    supply: supplyBalance,
    supplyBreakdown: JSON.stringify(supplyBreakdown),
    exchangeRate: newRatio,
    rateLastUpdatedAt: BigInt(currentTimestamp),
    apr: JSON.stringify(supplyAprOutput),
    // earnAPI
    supplyUsd: supplyBalance,
  });

  const protocolState = {
    supply: vaultSupply,
    exchangeRate: newRatio,
    usdPrice: BigDecimal(1),
    // ethPrice: ethPrice,
  };

  return protocolState;
}
