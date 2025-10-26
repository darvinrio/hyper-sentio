/**
 * Examples for using the ledger updates loaders
 */
import {
  getUserLedgerUpdates,
  getSupportedLedgerUpdateTypes,
  filterLedgerUpdatesByType,
} from "./index.js";
import {
  Tx,
  DepositTx,
  WithdrawTx,
  VaultDepositTx,
  VaultWithdrawTx,
  InternalTransferTx,
  AccountClassTransferTx,
  SpotTransferTx,
  CStakingTransferTx,
  AccountActivationGasTx,
} from "../../core_types/index.js";
import { EthContext } from "@sentio/sdk/eth";

/**
 * Example function to demonstrate loading and filtering ledger updates
 */
export async function demonstrateLedgerUpdates(
  ctx: EthContext,
  address: string,
) {
  console.log(`\n=== Ledger Updates Demo for ${address} ===`);

  // Show supported transaction types
  console.log("\nSupported ledger update types:");
  const supportedTypes = getSupportedLedgerUpdateTypes();
  supportedTypes.forEach((type) => console.log(`  - ${type}`));

  // Load all ledger updates
  const allUpdates = await getUserLedgerUpdates(ctx, address);
  console.log(`\nLoaded ${allUpdates.length} total ledger updates`);

  if (allUpdates.length === 0) {
    console.log("No ledger updates found for this address");
    return;
  }

  // Group by transaction type
  const updatesByType: Record<string, number> = {};
  allUpdates.forEach((update) => {
    const type = update.delta.type;
    updatesByType[type] = (updatesByType[type] || 0) + 1;
  });

  console.log("\nTransaction type breakdown:");
  Object.entries(updatesByType)
    .sort(([, a], [, b]) => b - a)
    .forEach(([type, count]) => {
      console.log(`  ${type}: ${count}`);
    });

  // Filter and demonstrate specific transaction types
  await demonstrateBasicTransactions(allUpdates);
  await demonstrateVaultTransactions(allUpdates);
  await demonstrateTransferTransactions(allUpdates);
  await demonstrateStakingGasTransactions(allUpdates);
}

/**
 * Demonstrate basic transactions (deposit, withdraw)
 */
async function demonstrateBasicTransactions(allUpdates: Tx[]) {
  console.log("\n--- Basic Transactions ---");

  // Filter deposits
  const deposits = filterLedgerUpdatesByType<Tx>(allUpdates, "deposit");
  console.log(`Deposits: ${deposits.length}`);
  if (deposits.length > 0) {
    const depositTx = deposits[0].delta as DepositTx;
    console.log(`  Sample deposit: ${depositTx.usdc} USDC`);
  }

  // Filter withdrawals
  const withdrawals = filterLedgerUpdatesByType<Tx>(allUpdates, "withdraw");
  console.log(`Withdrawals: ${withdrawals.length}`);
  if (withdrawals.length > 0) {
    const withdrawTx = withdrawals[0].delta as WithdrawTx;
    console.log(
      `  Sample withdrawal: ${withdrawTx.usdc} USDC, fee: ${withdrawTx.fee}, nonce: ${withdrawTx.nonce}`,
    );
  }
}

/**
 * Demonstrate vault transactions
 */
async function demonstrateVaultTransactions(allUpdates: Tx[]) {
  console.log("\n--- Vault Transactions ---");

  // Filter vault deposits
  const vaultDeposits = filterLedgerUpdatesByType<Tx>(
    allUpdates,
    "vaultDeposit",
  );
  console.log(`Vault deposits: ${vaultDeposits.length}`);
  if (vaultDeposits.length > 0) {
    const vaultDepositTx = vaultDeposits[0].delta as VaultDepositTx;
    console.log(
      `  Sample vault deposit: ${vaultDepositTx.usdc} USDC to ${vaultDepositTx.vault}`,
    );
  }

  // Filter vault withdrawals
  const vaultWithdrawals = filterLedgerUpdatesByType<Tx>(
    allUpdates,
    "vaultWithdraw",
  );
  console.log(`Vault withdrawals: ${vaultWithdrawals.length}`);
  if (vaultWithdrawals.length > 0) {
    const vaultWithdrawTx = vaultWithdrawals[0].delta as VaultWithdrawTx;
    console.log(
      `  Sample vault withdrawal: ${vaultWithdrawTx.netWithdrawnUsd} USDC from ${vaultWithdrawTx.vault}`,
    );
    console.log(
      `    Requested: ${vaultWithdrawTx.requestedUsd}, Commission: ${vaultWithdrawTx.commission}`,
    );
  }
}

/**
 * Demonstrate transfer transactions
 */
async function demonstrateTransferTransactions(allUpdates: Tx[]) {
  console.log("\n--- Transfer Transactions ---");

  // Internal transfers
  const internalTransfers = filterLedgerUpdatesByType<Tx>(
    allUpdates,
    "internalTransfer",
  );
  console.log(`Internal transfers: ${internalTransfers.length}`);
  if (internalTransfers.length > 0) {
    const transferTx = internalTransfers[0].delta as InternalTransferTx;
    console.log(
      `  Sample internal transfer: ${transferTx.usdc} USDC from ${transferTx.user} to ${transferTx.destination}`,
    );
  }

  // Account class transfers
  const accountTransfers = filterLedgerUpdatesByType<Tx>(
    allUpdates,
    "accountClassTransfer",
  );
  console.log(`Account class transfers: ${accountTransfers.length}`);
  if (accountTransfers.length > 0) {
    const accountTx = accountTransfers[0].delta as AccountClassTransferTx;
    const direction = accountTx.toPerp ? "to Perp" : "to Spot";
    console.log(
      `  Sample account transfer: ${accountTx.usdc} USDC ${direction}`,
    );
  }

  // Spot transfers
  const spotTransfers = filterLedgerUpdatesByType<Tx>(
    allUpdates,
    "spotTransfer",
  );
  console.log(`Spot transfers: ${spotTransfers.length}`);
  if (spotTransfers.length > 0) {
    const spotTx = spotTransfers[0].delta as SpotTransferTx;
    console.log(
      `  Sample spot transfer: ${spotTx.amount} ${spotTx.token} (${spotTx.usdcValue} USDC value)`,
    );
  }
}

/**
 * Demonstrate staking and gas transactions
 */
async function demonstrateStakingGasTransactions(allUpdates: Tx[]) {
  console.log("\n--- Staking & Gas Transactions ---");

  // Staking transfers
  const stakingTransfers = filterLedgerUpdatesByType<Tx>(
    allUpdates,
    "cStakingTransfer",
  );
  console.log(`Staking transfers: ${stakingTransfers.length}`);
  if (stakingTransfers.length > 0) {
    const stakingTx = stakingTransfers[0].delta as CStakingTransferTx;
    const action = stakingTx.isDeposit ? "stake" : "unstake";
    console.log(
      `  Sample staking: ${action} ${stakingTx.amount} ${stakingTx.token}`,
    );
  }

  // Account activation gas
  const gasTransactions = filterLedgerUpdatesByType<Tx>(
    allUpdates,
    "accountActivationGas",
  );
  console.log(`Account activation gas: ${gasTransactions.length}`);
  if (gasTransactions.length > 0) {
    const gasTx = gasTransactions[0].delta as AccountActivationGasTx;
    console.log(`  Sample gas payment: ${gasTx.amount} ${gasTx.token}`);
  }
}

/**
 * Example function to analyze transaction patterns
 */
export async function analyzeLedgerUpdatePatterns(
  ctx: EthContext,
  address: string,
) {
  const updates = await getUserLedgerUpdates(ctx, address);

  if (updates.length === 0) {
    console.log("No transactions to analyze");
    return;
  }

  console.log("\n=== Transaction Pattern Analysis ===");

  // Calculate total volumes by type
  const volumes: Record<string, number> = {};
  const counts: Record<string, number> = {};

  updates.forEach((update) => {
    const type = update.delta.type;
    counts[type] = (counts[type] || 0) + 1;

    // Calculate volume for USDC-based transactions
    let volume = 0;
    const delta = update.delta;

    if ("usdc" in delta && typeof delta.usdc === "number") {
      volume = Math.abs(delta.usdc);
    } else if ("usdcValue" in delta && typeof delta.usdcValue === "number") {
      volume = Math.abs(delta.usdcValue);
    } else if (
      "netWithdrawnUsd" in delta &&
      typeof delta.netWithdrawnUsd === "number"
    ) {
      volume = Math.abs(delta.netWithdrawnUsd);
    }

    volumes[type] = (volumes[type] || 0) + volume;
  });

  console.log("\nTransaction volumes (USDC):");
  Object.entries(volumes)
    .filter(([, volume]) => volume > 0)
    .sort(([, a], [, b]) => b - a)
    .forEach(([type, volume]) => {
      console.log(`  ${type}: $${volume.toFixed(2)} (${counts[type]} txs)`);
    });

  // Time-based analysis
  const timeRange = {
    earliest: Math.min(...updates.map((u) => u.time)),
    latest: Math.max(...updates.map((u) => u.time)),
  };

  console.log("\nTime range:");
  console.log(`  Earliest: ${new Date(timeRange.earliest).toISOString()}`);
  console.log(`  Latest: ${new Date(timeRange.latest).toISOString()}`);
  console.log(
    `  Duration: ${Math.round((timeRange.latest - timeRange.earliest) / (1000 * 60 * 60 * 24))} days`,
  );

  return {
    totalTransactions: updates.length,
    transactionTypes: Object.keys(counts),
    volumes,
    counts,
    timeRange,
  };
}
