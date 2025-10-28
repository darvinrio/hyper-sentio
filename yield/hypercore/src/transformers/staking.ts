import { EthContext } from "@sentio/sdk/eth";
import { Tx } from "../coreTypes/userledgerUpdates.js";
import { StakePosition } from "../schema/schema.js";

export async function userStakeStateUpdate(ctx: EthContext, stake: Tx) {
  const time = stake.time;
  if (stake.delta.type !== "cStakingTransfer") {
    return;
  }
  const isDeposit = stake.delta.isDeposit;
  const amount = stake.delta.amount;

  const currentStakeState = await ctx.store.get(StakePosition, "LATEST");
  if (currentStakeState) {
    const newStakeState = new StakePosition({
      id: "LATEST",
      stakedAmount: isDeposit
        ? currentStakeState.stakedAmount + amount
        : currentStakeState.stakedAmount - amount,
      lastUpdatedAt: BigInt(time),
      rate: currentStakeState.rate,
    });
    await ctx.store.upsert(newStakeState);
  } else {
    const newStakeState = new StakePosition({
      id: "LATEST",
      stakedAmount: isDeposit ? amount : 0,
      lastUpdatedAt: BigInt(time),
      rate: 0,
    });
    await ctx.store.upsert(newStakeState);
  }
}
