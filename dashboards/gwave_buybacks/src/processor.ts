import { Counter } from "@sentio/sdk";
import { EthChainId } from "@sentio/chain";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";

const buyBackCounter = Counter.register("token");

const BUYBACK_EOA = "0x50777c276b7D75e1714F2Aa90f2Ef9df355F607a";
const GWAVE = "0x855CeDD0e13BE116f3EB17FA7B7b682999f55C4f";
const TOKEN = HYPEREVM_TOKEN_ADDRESSES.HWAVE;
const START_BLOCK = 17057449;

const transferFilter = ERC20Processor.filters.Transfer(BUYBACK_EOA, GWAVE);

ERC20Processor.bind({
  address: TOKEN,
  network: EthChainId.HYPER_EVM,
  startBlock: START_BLOCK,
}).onEventTransfer(async (event, ctx) => {
  const amount = event.args.value;
  buyBackCounter.add(ctx, amount);
  ctx.eventLogger.emit("buyback", {
    amount: amount,
    amountScaled: amount.scaleDown(18),
  });
}, transferFilter);
