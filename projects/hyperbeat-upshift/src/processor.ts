import {
  DepositEvent,
  TokenizedAccountContext,
  TokenizedAccountProcessor,
  WithdrawalRequestedEvent,
} from "./types/eth/tokenizedaccount.js";

import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const vaultType = "Upshift";

TokenizedAccountProcessor.bind({
  network: config.network,
  startBlock: config.startBlock,
  address: config.oracleAddress,
})
  .onEventDeposit(logRate)
  .onEventWithdrawalRequested(logRate);

async function logRate(
  event: DepositEvent | WithdrawalRequestedEvent,
  ctx: TokenizedAccountContext,
) {
  const { shares, assets } = event.args;
  const rate = assets
    .scaleDown(config.decimals)
    .div(shares.scaleDown(config.decimals))
    .decimalPlaces(config.decimals, BigDecimal.ROUND_DOWN);
  ctx.eventLogger.emit("upshiftAprDebug", {
    vaultName: config.vaultName,
    vaultAddress: config.vaultAddress,
    oracleAddress: config.oracleAddress,
    eventName: event.name,
    shares: shares,
    assets: assets,
    rate: rate,
  });
}
