/**
 * Parsers for vault-related transactions (vaultDeposit, vaultWithdraw)
 */
import { VaultDepositTx, VaultWithdrawTx } from "../../core_types/index.js";
import { DeltaParser } from "./base.js";

/**
 * Parser for vault deposit transactions
 */
export class VaultDepositTxParser implements DeltaParser<VaultDepositTx> {
  canParse(type: string): boolean {
    return type === "vaultDeposit";
  }

  parse(delta: any): VaultDepositTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "vaultDeposit",
      vault: delta.vault,
      usdc: Number(delta.usdc || 0),
    };
  }
}

/**
 * Parser for vault withdraw transactions
 */
export class VaultWithdrawTxParser implements DeltaParser<VaultWithdrawTx> {
  canParse(type: string): boolean {
    return type === "vaultWithdraw";
  }

  parse(delta: any): VaultWithdrawTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "vaultWithdraw",
      vault: delta.vault,
      user: delta.user,
      requestedUsd: Number(delta.requestedUsd),
      commission: Number(delta.commission),
      closingCost: Number(delta.closingCost),
      basis: Number(delta.basis),
      netWithdrawnUsd: Number(delta.netWithdrawnUsd),
    };
  }
}
