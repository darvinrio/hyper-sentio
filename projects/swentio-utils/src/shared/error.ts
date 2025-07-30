import { EthContext } from "@sentio/sdk/eth";

export class FallthroughError extends Error {
  constructor(ctx: EthContext, message: string, functionName: string) {
    // Format the message with function name, block, tx, and user message
    const formattedMessage = `Fallthrough error in ${functionName} at block:${ctx.blockNumber} tx:${ctx.transactionHash}: ${message}`;

    super(formattedMessage);

    // Set the error name for better identification in stack traces/logs
    this.name = "FallthroughError";

    // Preserve the stack trace (skipping the constructor itself)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, FallthroughError);
    }
  }
}
