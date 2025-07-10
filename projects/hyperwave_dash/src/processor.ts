import { EthContext, RichBlock } from "@sentio/sdk/eth";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";

ERC20Processor.bind({
  address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", // USDT
}).onTimeInterval(TimeHandler, 4 * 60, 999999);

async function TimeHandler(block: RichBlock, ctx: EthContext) {
  ctx.eventLogger.emit("update_log", {
    message: "it works",
  });
}
