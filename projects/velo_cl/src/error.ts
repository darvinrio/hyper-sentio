import { LogLevel } from "@sentio/sdk";
import { EthContext } from "@sentio/sdk/eth";

export class MissingStateError extends Error {
    constructor(ctx:EthContext) {
        super(`State not found at block:${ctx.blockNumber} at tx:${ctx.transactionHash}`)
        this.name = "MissingStateError";
        Object.setPrototypeOf(this, MissingStateError.prototype);
        ctx.eventLogger.emit("missing_state", {
            severity: LogLevel.CRITICAL
        })
    }
}