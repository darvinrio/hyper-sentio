import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EVCProcessor } from "./types/eth/evc.js";
import { updateAllAccountsBorrow, updateOneBorrow } from "./borrow.js";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { getProtocolState } from "./state.js";
import { updateAllAccountsSupply, updateOneSupply } from "./supply.js";
import { isNullAddress } from "@sentio/sdk/eth";

const config = configs[deploymentID];

// tracking debt updates via EVC
EVCProcessor.bind({
  address: config.evc,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventAccountStatusCheck(
    async (event, ctx) => {
      const { account, controller } = event.args;
      if (isNullAddress(account)) {
        return;
      }
      const protocolState = await updateOneBorrow(ctx, account, event.name);
      await updateAllAccountsSupply(ctx, protocolState, "AccountStatusCheck");
    },
    EVCProcessor.filters.AccountStatusCheck(null, config.debtVaultAddress),
  )
  .onTimeInterval(
    async (_, ctx) => {
      await updateAllAccountsBorrow(ctx, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

// tracking supply updates via ERC20
ERC20Processor.bind({
  address: config.debtVaultAddress,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventTransfer(async (event, ctx) => {
    const protocolState = await getProtocolState(ctx, "Transfer");
    const { from, to, value } = event.args;
    if (from === to) {
      await updateOneSupply(ctx, protocolState, from);
      return;
    }
    await Promise.all([
      updateOneSupply(ctx, protocolState, from),
      updateOneSupply(ctx, protocolState, to),
    ]);
  })
  .onTimeInterval(
    async (_, ctx) => {
      const protocolState = await getProtocolState(ctx, "TimeInterval");
      await updateAllAccountsSupply(ctx, protocolState, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );
