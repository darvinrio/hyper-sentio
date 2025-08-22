import { EthChainId } from "@sentio/sdk/eth";
import { HoldingManagerProcessor } from "./types/eth/holdingmanager.js";

const HOLDING_MANAGER_ADDRESS = "0x0000000A9FaCf0Be270c02DdfeCabD01CC194698";
const START_BLOCK = 22295652;

HoldingManagerProcessor.bind({
  address: HOLDING_MANAGER_ADDRESS,
  startBlock: START_BLOCK,
  network: EthChainId.ETHEREUM,
}).onEventHoldingCreated(async (event, ctx) => {
  const { user, holdingAddress } = event.args;
  ctx.eventLogger.emit("holding_created", {
    user: user,
    holding_address: holdingAddress,
  });
});
