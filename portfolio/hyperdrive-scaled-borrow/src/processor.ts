import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { IMarketContext, IMarketProcessor } from "./types/eth/imarket.js";
import { Account, PositionState, PositionType } from "./schema/schema.js";
import { BigDecimal } from "@sentio/sdk";
import {
  BalanceOutput,
  PointInfo,
  PointOutput,
} from "@swell-network/swentio-utils/dist/shared/types.js";
import { multicallAllAccountStates } from "./multicall.js";
import { groupAndSumPoints } from "@swell-network/swentio-utils/dist/shared/utils.js";
import { getProtocolState } from "./state.js";
import { ERC20State } from "./types.js";

const config = configs[deploymentID];
const pointEarningCollateralAddresses = config.pointEarningCollaterals.map(
  (a) => a.token.address,
);

IMarketProcessor.bind({
  address: config.marketAddress,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventDeposit(async (event, ctx) => {
    const owner = event.args.owner;
    await updateAll(ctx, event.name, owner);
  })
  .onEventWithdraw(async (event, ctx) => {
    const owner = event.args.owner;
    await updateAll(ctx, event.name, owner);
  })
  .onEventBorrow(async (event, ctx) => {
    const account = event.args.account;
    await updateAll(ctx, event.name, account);
  })
  .onEventRepay(async (event, ctx) => {
    const account = event.args.account;
    await updateAll(ctx, event.name, account);
  })
  .onEventSupplyCollateral(async (event, ctx) => {
    const account = event.args.account;
    await updateAll(ctx, event.name, account);
  })
  .onEventWithdrawCollateral(async (event, ctx) => {
    const account = event.args.account;
    event.args;
    await updateAll(ctx, event.name, account);
  })
  .onEventLiquidate(async (event, ctx) => {
    const account = event.args.account;
    await updateAll(ctx, event.name, account);
  })
  .onTimeInterval(
    async (_, ctx) => {
      await updateAll(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

async function updateAll(
  ctx: IMarketContext,
  triggerEvent: string,
  address?: string,
) {
  const oldAccounts = await ctx.store.list(Account);
  if (address) {
    // check if account already exists else create new
    let account = oldAccounts.find((a) => a.id === address);
    if (!account) {
      account = new Account({
        id: address,
        updatedAt: BigInt(ctx.timestamp.getTime()),
        collateralBalances: pointEarningCollateralAddresses.map(() =>
          BigDecimal(0),
        ),
        supplyBalance: BigDecimal(0),
        borrowBalance: BigDecimal(0),
        borrowScalingFactor: BigDecimal(0),
      });
      oldAccounts.push(account);
    }
  }
  const newAccounts = await multicallAllAccountStates(ctx, oldAccounts);
  const poolState = await getProtocolState(ctx, newAccounts, triggerEvent);
  const deleteAccountAddresses: string[] = [];
  const upsertAccounts: Account[] = [];
  newAccounts.map((newAccount, i) => {
    const account = oldAccounts[i];
    if (newAccount.borrowBalance.eq(0) && newAccount.supplyBalance.eq(0)) {
      deleteAccountAddresses.push(newAccount.id as string);
    } else {
      upsertAccounts.push(newAccount);
    }
    const newAccountsAndPositions = accountToPositions(ctx, newAccount);
    const oldAccountsAndPositions = accountToPositions(ctx, account);
    newAccountsAndPositions.map((newAP, i) => {
      const oldAP = oldAccountsAndPositions[i];
      processPosition(
        ctx,
        poolState,
        oldAP.position,
        newAP.position,
        oldAP.points,
        triggerEvent,
      );
    });
  });
  await ctx.store.upsert(upsertAccounts);
  await ctx.store.delete(Account, deleteAccountAddresses);
}

function accountToPositions(
  ctx: IMarketContext,
  account: Account,
): { position: PositionState; points: PointInfo[] }[] {
  // const collateralAccountsAndPoints = config.pointEarningCollaterals.map(
  //   (col, i) => {
  //     const points = col.points;
  //     const collateralBalance = account.collateralBalances[i];
  //     const position = new PositionState({
  //       id: `${account.id}_${PositionType.Collateral}_${col.token.address}`,
  //       address: account.id as string,
  //       type: PositionType.Collateral,
  //       balance: collateralBalance,
  //       updatedAt: account.updatedAt,
  //     });
  //     return {
  //       position,
  //       points,
  //     };
  //   },
  // );
  const borrowPosition = new PositionState({
    id: `${account.id}_${PositionType.Borrow}`,
    address: account.id as string,
    type: PositionType.Borrow,
    balance: account.borrowBalance.times(account.borrowScalingFactor),
    updatedAt: account.updatedAt,
  });
  const supplyPosition = new PositionState({
    id: `${account.id}_${PositionType.Supply}`,
    address: account.id as string,
    type: PositionType.Supply,
    balance: account.supplyBalance,
    updatedAt: account.updatedAt,
  });
  const positionsAndPoints = [
    // ...collateralAccountsAndPoints,
    {
      position: borrowPosition,
      points: config.points,
    },
    {
      position: supplyPosition,
      points: config.points,
    },
  ];

  return positionsAndPoints;
}

function processPosition(
  ctx: IMarketContext,
  poolState: ERC20State,
  oldPosition: PositionState,
  newPosition: PositionState,
  pointsInfo: PointInfo[],
  triggerEvent: string,
) {
  const prevUpdatedAt = oldPosition.updatedAt;
  const newUpdatedAt = newPosition.updatedAt;
  const deltaSeconds = (newUpdatedAt - prevUpdatedAt) / 1000n;
  const hoursElapsed = deltaSeconds.asBigDecimal().div(3600);
  // const balanceHours = oldPosition.balance.times(hoursElapsed);

  const rate =
    oldPosition.type === PositionType.Supply
      ? poolState.exchangeRate
      : BigDecimal(1);
  const oldTokenBalances = [oldPosition.balance.times(rate)];
  const newTokenBalances = [newPosition.balance.times(rate)];
  const pointMap = [pointsInfo];

  const points: PointOutput[] = oldTokenBalances.flatMap(
    (prevBalance, index) => {
      return pointMap[index].map((point) => {
        const {
          campaignId,
          pointId,
          startTimestamp,
          endTimestamp,
          baseRatePerHour,
          multiplier,
        } = point;

        const calcStartTimestamp =
          startTimestamp < prevUpdatedAt ? prevUpdatedAt : startTimestamp;
        const calcEndTimestamp =
          endTimestamp > newUpdatedAt ? newUpdatedAt : endTimestamp;
        const pointSeconds =
          calcEndTimestamp > calcStartTimestamp
            ? (calcEndTimestamp - calcStartTimestamp) / 1000n
            : 0n;
        const pointHours = pointSeconds.asBigDecimal().div(3600);

        const pointsEarned = prevBalance
          .times(pointHours)
          .times(baseRatePerHour)
          .times(multiplier);

        const pointSpeed = newTokenBalances[index]
          .times(baseRatePerHour)
          .times(multiplier)
          .div(3600); // convert 1 hour point to 1 second point

        return {
          campaignId,
          pointId,
          pointSeconds,
          pointsEarned,
          pointSpeed,
          calcStartTimestamp,
          calcEndTimestamp,
        };
      });
    },
  );

  const newBalanceUSD = newPosition.balance
    .times(rate)
    .times(poolState.usdPrice);
  const balanceBreakdown: BalanceOutput[] = [];

  ctx.eventLogger.emit("account_snapshot", {
    id: oldPosition.id as string,
    account: oldPosition.address,
    sub_protocol_id: oldPosition.type,
    triggerEvent,
    points: JSON.stringify(groupAndSumPoints(points)),
    pointsBreakDown: JSON.stringify(points),
    prevBalance: oldPosition.balance,
    newBalance: newPosition.balance,
    prevUpdatedAt,
    newUpdatedAt,
    // balanceHours,
    rate,
    newBalanceUSD: newBalanceUSD,
    newBalanceBreakDown: JSON.stringify(balanceBreakdown),
  });
}
