import { EthContext } from "@sentio/sdk/eth";
import { PositionState, PositionType } from "../schema/schema.js";

export function updateBalance(
  ctx: EthContext,
  balances: PositionState[],
  address: string,
  token: `0x${string}`,
  change: bigint,
): PositionState {
  const id = `${address}_${PositionType.PT}_${token}`;
  const currentBalance = balances.find((b) => b.id === id)?.balance || 0n;
  const newBalance = currentBalance + change;
  return new PositionState({
    id: id,
    address: address,
    token: token,
    type: PositionType.PT,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: newBalance,
  });
}
