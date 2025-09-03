import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { START_BLOCK, TOKENS } from "./config.js";
import { EthChainId } from "@sentio/sdk/eth";

const filters = [
  ERC20Processor.filters.Transfer(
    "0x0000000000000000000000000000000000000000",
    null,
  ),
  ERC20Processor.filters.Transfer(
    null,
    "0x0000000000000000000000000000000000000000",
  ),
];

TOKENS.forEach((tokenAddress) => {
  ERC20Processor.bind({
    address: tokenAddress,
    network: EthChainId.HYPER_EVM,
    startBlock: START_BLOCK,
  }).onEventTransfer(async (event, ctx) => {
    ctx.eventLogger.emit("transfer", {
      from: event.args.from,
      to: event.args.to,
      value: event.args.value,
    });
  });
});
