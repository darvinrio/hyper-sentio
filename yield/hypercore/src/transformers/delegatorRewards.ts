import { EthContext } from "@sentio/sdk/eth";
import { StakePosition } from "../schema/schema.js";
import { DelegatorRewards } from "../coreTypes/delegatorRewards.js";

export async function userStakeRewardStateUpdate(
  ctx: EthContext,
  reward: DelegatorRewards,
) {
  const time = reward.time;
  const amount = reward.totalAmount;

  const currentStakeState = await ctx.store.get(StakePosition, "LATEST");
  if (currentStakeState) {
    const timePeriod = 364;
    const rate = (amount / currentStakeState.stakedAmount) * 100 * timePeriod;
    const newStakeState = new StakePosition({
      id: "LATEST",
      stakedAmount: currentStakeState.stakedAmount + amount,
      lastUpdatedAt: BigInt(time),
      rate: rate,
    });
    await ctx.store.upsert(newStakeState);
  } else {
    const newStakeState = new StakePosition({
      id: "LATEST",
      stakedAmount: amount,
      lastUpdatedAt: BigInt(time),
      rate: 0,
    });
    await ctx.store.upsert(newStakeState);
  }
}
