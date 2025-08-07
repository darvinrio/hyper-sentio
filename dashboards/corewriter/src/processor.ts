import { EthChainId } from "@sentio/sdk/eth";
import { CoreWriterProcessor } from "./types/eth/corewriter.js";
import { actionIdMap } from "./constants.js";

CoreWriterProcessor.bind({
  address: "0x3333333333333333333333333333333333333333",
  startBlock: 0,
  network: EthChainId.HYPER_EVM,
}).onEventRawAction((event, ctx) => {
  const { data, user } = event.args;
  const encodingVersion = parseInt(data.slice(2, 4), 16);
  const actionId = parseInt(data.slice(4, 10), 16);
  ctx.eventLogger.emit("RawAction", {
    data: data,
    user: user,
    encodingVersion: encodingVersion,
    actionId: actionId,
    action: actionIdMap[actionId] || "Unknown Action",
  });
});
