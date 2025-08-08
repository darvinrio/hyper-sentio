import { EthChainId } from "@sentio/sdk/eth";
import { CoreWriterProcessor } from "./types/eth/corewriter.js";
import { processLog } from "./decoder.js";

CoreWriterProcessor.bind({
  address: "0x3333333333333333333333333333333333333333",
  startBlock: 0,
  network: EthChainId.HYPER_EVM,
}).onEventRawAction((event, ctx) => {
  const { data, user } = event.args;
  const processedLog = processLog(data);
  ctx.eventLogger.emit("RawAction", {
    data: data,
    user: user,
    encodingVersion: processedLog.encodingVersion,
    actionId: processedLog.actionId,
    action: processedLog.actionName,
    decodedJson: JSON.stringify(processedLog.decodedJson),
  });
});
