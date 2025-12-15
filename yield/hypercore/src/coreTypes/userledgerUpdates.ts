/**
 * User ledger updates types for hypercore
 */

export interface DepositTx {
  type: "deposit";
  /** USDC amount deposited */
  usdc: number;
}

export interface WithdrawTx {
  type: "withdraw";
  /** USDC amount withdrawn */
  usdc: number;
  /** Withdrawal nonce */
  nonce: number;
  /** Withdrawal fee */
  fee: number;
}

export interface VaultDepositTx {
  type: "vaultDeposit";
  /** Vault address */
  vault: string;
  /** USDC amount deposited to vault */
  usdc: number;
}

export interface VaultWithdrawTx {
  type: "vaultWithdraw";
  /** Vault address */
  vault: string;
  /** User address */
  user: string;
  /** USDC amount requested for withdrawal */
  requestedUsd: number;
  /** Commission fee */
  commission: number;
  /** Closing cost */
  closingCost: number;
  /** Basis amount */
  basis: number;
  /** USDC amount withdrawn from vault */
  netWithdrawnUsd: number;
}

export interface InternalTransferTx {
  type: "internalTransfer";
  /** USDC amount transferred */
  usdc: number;
  /** User address initiating the transfer */
  user: string;
  /** Destination user address */
  destination: string;
  /** Transfer fee */
  fee: number;
}

export interface AccountClassTransferTx {
  type: "accountClassTransfer";
  /** USDC amount transferred */
  usdc: number;
  /** True if transferring to Perp account, False if to Spot account */
  toPerp: boolean;
}

export interface SpotTransferTx {
  type: "spotTransfer";
  /** Token being transferred */
  token: string;
  /** Amount of token transferred */
  amount: number;
  /** USDC value of the token transferred */
  usdcValue: number;
  /** User address initiating the transfer */
  user: string;
  /** Destination user address */
  destination: string;
  /** Transfer fee */
  fee: number;
  /** Native token fee for the transfer */
  nativeTokenFee: number;
  /** Token used to pay the fee */
  feeToken?: string | null;
}

export interface CStakingTransferTx {
  type: "cStakingTransfer";
  /** Token being staked/unstaked */
  token: string;
  /** Amount of token staked/unstaked */
  amount: number;
  /** True if deposit (stake), False if withdrawal (unstake) */
  isDeposit: boolean;
}

export interface SendTx {
  type: "send";
  /** User address */
  user: string;
  /** Destination address */
  destination: string;
  /** Source DEX (e.g., 'spot') */
  sourceDex: string;
  /** Destination DEX (e.g., 'spot') */
  destinationDex: string;
  /** Token symbol */
  token: string;
  /** Amount transferred */
  amount: number;
  /** USDC value of transfer */
  usdcValue: number;
  /** Fee amount denominated in feeToken */
  fee: number;
  /** Native token fee */
  nativeTokenFee: number;
  /** Nonce */
  nonce: number;
  /** Fee token symbol */
  feeToken: string;
}

export interface AccountActivationGasTx {
  type: "accountActivationGas";
  /** Gas fee for account activation */
  amount: number;
  /** Token used to pay the gas fee */
  token: string;
}

export type LedgerUpdate =
  | DepositTx
  | WithdrawTx
  | VaultDepositTx
  | VaultWithdrawTx
  | InternalTransferTx
  | AccountClassTransferTx
  | SpotTransferTx
  | CStakingTransferTx
  | AccountActivationGasTx
  | SendTx;

export interface Tx {
  /** Timestamp in milliseconds */
  time: number;
  /** Transaction hash */
  hash: string;
  /** Ledger update details */
  delta: LedgerUpdate;
  /** Model name */
  readonly name: "Tx";
}

export class TxHelper {
  constructor(private tx: Tx) {}

  /** Returns the Date object corresponding to the transaction time */
  get datetime(): Date {
    return new Date(this.tx.time);
  }

  /** Returns the transaction name based on the delta type */
  get name(): string {
    return this.tx.delta.type + "Tx";
  }
}
