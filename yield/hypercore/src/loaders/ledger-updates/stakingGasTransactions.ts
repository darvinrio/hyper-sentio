/**
 * Parsers for staking and gas-related transactions (cStakingTransfer, accountActivationGas)
 */
import {
  CStakingTransferTx,
  AccountActivationGasTx,
} from "../../core_types/index.js";
import { DeltaParser } from "./base.js";

/**
 * Parser for staking transfer transactions
 */
export class CStakingTransferTxParser
  implements DeltaParser<CStakingTransferTx>
{
  canParse(type: string): boolean {
    return type === "cStakingTransfer";
  }

  parse(delta: any): CStakingTransferTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "cStakingTransfer",
      token: delta.token,
      amount: Number(delta.amount),
      isDeposit: Boolean(delta.isDeposit),
    };
  }
}

/**
 * Parser for account activation gas transactions
 */
export class AccountActivationGasTxParser
  implements DeltaParser<AccountActivationGasTx>
{
  canParse(type: string): boolean {
    return type === "accountActivationGas";
  }

  parse(delta: any): AccountActivationGasTx | null {
    if (!this.canParse(delta.type)) {
      return null;
    }

    return {
      type: "accountActivationGas",
      amount: Number(delta.amount),
      token: delta.token,
    };
  }
}
