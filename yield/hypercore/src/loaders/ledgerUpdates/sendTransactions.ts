import { SendTx } from "../../coreTypes/index.js";
import { DeltaParser } from "./base.js";

/**
 * Parser for send transactions
 */
export class SendTxParser implements DeltaParser<SendTx> {
  canParse(type: string): boolean {
    return type === "send";
  }

  parse(delta: any): SendTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "send",
      user: delta.user,
      destination: delta.destination,
      sourceDex: delta.sourceDex,
      destinationDex: delta.destinationDex,
      token: delta.token,
      amount: Number(delta.amount || 0),
      usdcValue: Number(delta.usdcValue || 0),
      fee: Number(delta.fee || 0),
      nativeTokenFee: Number(delta.nativeTokenFee || 0),
      nonce: Number(delta.nonce || 0),
      feeToken: delta.feeToken,
    };
  }
}
