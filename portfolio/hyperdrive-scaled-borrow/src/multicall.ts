import { IMarketContext } from "./types/eth/imarket.js";
import {
  getMultiCallContractOnContext,
  Multicall3,
} from "./types/eth/multicall.js";
import {
  getIAccountLensContractOnContext,
  IAccountLens,
} from "./types/eth/iaccountlens.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import { Account } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const pointEarningCollateralAddresses = config.pointEarningCollaterals.map(
  (a) => a.token.address,
);

const MULTICALL = "0xcA11bde05977b3631167028862bE2a173976CA11";
const BATCH_SIZE = 256;

export async function multicallAllAccountStates(
  ctx: IMarketContext,
  oldAccounts: Account[],
): Promise<Account[]> {
  const multiCall = getMultiCallContractOnContext(ctx, MULTICALL);
  const accountLens = getIAccountLensContractOnContext(ctx, config.accountLens);
  const accountAddresses = oldAccounts.map((a) => a.id);

  const allCalls: Promise<Multicall3.ResultStructOutput[]>[] = [];

  for (let i = 0; i < accountAddresses.length; i += BATCH_SIZE) {
    const batch = accountAddresses.slice(i, i + BATCH_SIZE);
    const calls = batch.map((address) => {
      return {
        target: config.accountLens,
        callData: accountLens.rawContract.interface.encodeFunctionData(
          "getMarketsQuery",
          [address, [config.marketId]],
        ),
      };
    });

    allCalls.push(multiCall.callStatic.tryAggregate(true, calls));
  }
  const callOutputs = (await Promise.all(allCalls)).flat();
  const accountInfos: IAccountLens.MarketsQueryStructOutput[] = callOutputs.map(
    (call) => {
      if (call.success) {
        const decoded = accountLens.rawContract.interface.decodeFunctionResult(
          "getMarketsQuery",
          call.returnData,
        );
        ctx.eventLogger.emit("debug_account", {
          data: JSON.stringify(
            decoded[0] as IAccountLens.MarketsQueryStructOutput,
          ),
        });
        return decoded[0];
      }
      return null;
    },
  );

  const newAccounts: Account[] = [];
  for (let i = 0; i < accountInfos.length; i++) {
    const accountInfo = accountInfos[i];
    const address = accountAddresses[i];
    newAccounts.push(processAccountInfo(ctx, accountInfo, address as string));
  }

  return newAccounts;
}

function processAccountInfo(
  ctx: IMarketContext,
  accountInfo: IAccountLens.MarketsQueryStructOutput,
  accountAddresses: string,
) {
  const position = accountInfo.markets.find(
    (m) => m.marketId === config.marketId,
  );
  if (position) {
    const supply = position.assets.scaleDown(config.debtUnderlying.decimals);
    const borrow = position.liabilities.scaleDown(
      config.debtUnderlying.decimals,
    );
    const totalCollateral = position.totalValue.scaleDown(
      config.debtUnderlying.decimals,
    );
    const pointEarningCollateralValue = position.collateral.reduce((sum, v) => {
      if (pointEarningCollateralAddresses.includes(v.token)) {
        return sum.plus(v.totalValue.scaleDown(config.debtUnderlying.decimals));
      }
      return sum;
    }, BigDecimal(0));
    const borrowScalingFactor = totalCollateral.isZero()
      ? BigDecimal(0)
      : pointEarningCollateralValue.div(totalCollateral);

    const pointEarningCollateralBalances = config.pointEarningCollaterals.map(
      (c) => {
        const collateral = position.collateral.find(
          (pc) => pc.token === c.token.address,
        );
        if (collateral) {
          return collateral.totalValue.scaleDown(
            config.debtUnderlying.decimals,
          );
        }
        return BigDecimal(0);
      },
    );

    return new Account({
      id: accountAddresses,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      collateralBalances: pointEarningCollateralBalances,
      supplyBalance: supply,
      borrowBalance: borrow,
      borrowScalingFactor: borrowScalingFactor,
    });
  } else {
    return new Account({
      id: accountAddresses,
      updatedAt: BigInt(ctx.timestamp.getTime()),
      collateralBalances: pointEarningCollateralAddresses.map(() =>
        BigDecimal(0),
      ),
      supplyBalance: BigDecimal(0),
      borrowBalance: BigDecimal(0),
      borrowScalingFactor: BigDecimal(0),
    });
  }
}
