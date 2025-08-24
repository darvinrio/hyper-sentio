import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";
import { getIAccountLensContractOnContext } from "./types/eth/iaccountlens.js";
import { HyperDriveBorrowConfig } from "./types.js";
import { Account } from "./schema/schema.js";

export async function getHyperBorrowScaledBorrowBalance(
  ctx: EthContext,
  address: string,
  config: HyperDriveBorrowConfig,
): Promise<Account> {
  const accountLens = getIAccountLensContractOnContext(ctx, config.accountLens);
  const accountInfo = await accountLens.getMarketsQuery(address, [
    config.marketId,
  ]);
  const position = accountInfo.markets.find(
    (m) => m.marketId === config.marketId,
  );
  if (position) {
    const supply = position.assets.scaleDown(config.underlying.decimals);
    const borrow = position.liabilities.scaleDown(config.underlying.decimals);
    const totalCollateral = position.totalValue.scaleDown(
      config.underlying.decimals,
    );
    const pointEarningCollaterals = position.collateral.reduce((sum, v) => {
      if (
        config.pointEarningCollaterals.includes(v.token) &&
        !isNullAddress(v.token)
      ) {
        return sum.plus(v.totalValue.scaleDown(config.underlying.decimals));
      }
      return sum;
    }, BigDecimal(0));
    const borrowScalingFactor = totalCollateral.isZero()
      ? BigDecimal(0)
      : pointEarningCollaterals.div(totalCollateral);

    return new Account({
      id: address,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      collateralBalances: [totalCollateral],
      supplyBalance: supply,
      borrowBalance: borrow,
      borrowScalingFactor: borrowScalingFactor,
    });
  }
  return new Account({
    id: address,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    collateralBalances: [BigDecimal(0)],
    supplyBalance: BigDecimal(0),
    borrowBalance: BigDecimal(0),
    borrowScalingFactor: BigDecimal(0),
  });
}
