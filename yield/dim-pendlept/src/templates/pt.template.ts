import {
  ERC20Processor,
  ERC20ProcessorTemplate,
} from "@sentio/sdk/eth/builtin";
import { deploymentID } from "../deployment.js";
import { configs } from "../config.js";
import { PositionState, PositionType } from "../schema/schema.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const assets = config.whitelistedAssets.map((asset) => asset.address);
const whitelistedAddresses = config.whitelistedAddresses;

const transferFilters = whitelistedAddresses?.flatMap((addr) => [
  ERC20Processor.filters.Transfer(null, addr),
  ERC20Processor.filters.Transfer(addr, null),
]);

export const ptTemplate = new ERC20ProcessorTemplate()
.onEventTransfer(
  async (event, ctx) => {
    const { from, to, value } = event.args;
    const balances = await ctx.store.list(PositionState)
    const newStates = [];

    if (whitelistedAddresses?.includes(from)) {
        const currentBalance = balances.find(b => b.id === `${from}_${PositionType.PT}`)?.balance || BigDecimal(0);
        const newBalance = currentBalance.minus(value.scaleDown(18));
        const newFromState = new PositionState({
            id: `${from}_${PositionType.PT}`,
            address: from,
            type: PositionType.PT,
            updatedAt: BigInt(ctx.timestamp.getTime()),
            balance: newBalance,
        });
        newStates.push(newFromState);
    }
    if (whitelistedAddresses?.includes(to)) {
        const currentBalance = balances.find(b => b.id === `${to}_${PositionType.PT}`)?.balance || BigDecimal(0);
        const newBalance = currentBalance.plus(value.scaleDown(18));
        const newToState = new PositionState({
            id: `${to}_${PositionType.PT}`,
            address: to,
            type: PositionType.PT,
            updatedAt: BigInt(ctx.timestamp.getTime()),
            balance: newBalance,
        });
        newStates.push(newToState);
    }
  },
  transferFilters,
);
