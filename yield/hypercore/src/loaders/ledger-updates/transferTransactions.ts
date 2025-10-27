/**
 * Parsers for transfer-related transactions (internalTransfer, accountClassTransfer, spotTransfer)
 */
import {
  InternalTransferTx,
  AccountClassTransferTx,
  SpotTransferTx,
} from "../../core_types/index.js";
import { DeltaParser } from "./base.js";

/**
 * Parser for internal transfer transactions
 */
export class InternalTransferTxParser
  implements DeltaParser<InternalTransferTx>
{
  canParse(type: string): boolean {
    return type === "internalTransfer";
  }

  parse(delta: any): InternalTransferTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "internalTransfer",
      usdc: Number(delta.usdc || 0),
      user: delta.user,
      destination: delta.destination,
      fee: Number(delta.fee || 0),
    };
  }
}

/**
 * Parser for account class transfer transactions
 */
export class AccountClassTransferTxParser
  implements DeltaParser<AccountClassTransferTx>
{
  canParse(type: string): boolean {
    return type === "accountClassTransfer";
  }

  parse(delta: any): AccountClassTransferTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "accountClassTransfer",
      usdc: Number(delta.usdc || 0),
      toPerp: Boolean(delta.toPerp),
    };
  }
}

/**
 * Parser for spot transfer transactions
 */
export class SpotTransferTxParser implements DeltaParser<SpotTransferTx> {
  canParse(type: string): boolean {
    return type === "spotTransfer";
  }

  parse(delta: any): SpotTransferTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "spotTransfer",
      token: delta.token,
      amount: Number(delta.amount),
      usdcValue: Number(delta.usdcValue),
      user: delta.user,
      destination: delta.destination,
      fee: Number(delta.fee || 0),
      nativeTokenFee: Number(delta.nativeTokenFee || 0),
      feeToken: delta.feeToken || null,
    };
  }
}
