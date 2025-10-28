import { EthContext } from "@sentio/sdk/eth";
import { Tx } from "../coreTypes/userledgerUpdates.js";
import { COIN_ID_MAP } from "../constants/coinId.js";
import { StakePosition } from "../schema/schema.js";

export async function userStakeStateUpdate(ctx: EthContext, stake: Tx) {
  const time = stake.time;
  if (stake.delta.type !== "cStakingTransfer") {
    return;
  }
  const token = stake.delta.token;
  const tokenStd = token in COIN_ID_MAP ? COIN_ID_MAP[token] : token;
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
    });
    await ctx.store.upsert(newStakeState);
  } else {
    const newStakeState = new StakePosition({
      id: "LATEST",
      stakedAmount: isDeposit ? amount : 0,
      lastUpdatedAt: BigInt(time),
    });
    await ctx.store.upsert(newStakeState);
  }
}
