/**
 * Parsers for basic transaction types (deposit, withdraw)
 */
import { DepositTx, WithdrawTx } from "../../core_types/index.js";
import { DeltaParser } from "./base.js";

/**
 * Parser for deposit transactions
 */
export class DepositTxParser implements DeltaParser<DepositTx> {
  canParse(type: string): boolean {
    return type === "deposit";
  }

  parse(delta: any): DepositTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "deposit",
      usdc: Number(delta.usdc || 0),
    };
  }
}

/**
 * Parser for withdraw transactions
 */
export class WithdrawTxParser implements DeltaParser<WithdrawTx> {
  canParse(type: string): boolean {
    return type === "withdraw";
  }

  parse(delta: any): WithdrawTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "withdraw",
      usdc: Number(delta.usdc || 0),
      nonce: Number(delta.nonce),
      fee: Number(delta.fee || 0),
    };
  }
}
