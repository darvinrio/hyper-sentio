import { EthContext, RichBlock } from "@sentio/sdk/eth";
import { ATokenProcessor, InitializedEvent } from "./types/eth/atoken.js";

import * as fs from "fs";
import * as yaml from "js-yaml";
import { ConfigData } from "./types.js";
import { BlackListAddress } from "./schema/schema.js";

ATokenProcessor.bind({
  address: "0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c", // aUSDC
})
  .onEventInitialized(oneTimeHandler)
  .onTimeInterval(recurrringHandler, 4 * 60, 999999);

async function oneTimeHandler(event: InitializedEvent, ctx: EthContext) {
  ctx.eventLogger.emit("update_log", {
    message: "initial",
  });
  await loadAddressBlacklist(ctx);
}

async function recurrringHandler(block: RichBlock, ctx: EthContext) {
  ctx.eventLogger.emit("update_log", {
    message: "it works",
  });
}

async function loadAddressBlacklist(ctx: EthContext) {
  // Read and parse the YAML file
  try {
    const fileContents = fs.readFileSync("your-file.yaml", "utf8");
    const data = yaml.load(fileContents) as ConfigData;

    // Process each excluded protocol in a loop
    const blackList = data.excluded_protocols.map(
      (protocol) =>
        new BlackListAddress({
          id: protocol.address,
          updatedAt: BigInt(Date.now()),
          reason: protocol.reason,
        }),
    );

    ctx.store.upsert(blackList);
  } catch (error) {
    console.error("Error reading or parsing YAML file:", error);
  }
}
