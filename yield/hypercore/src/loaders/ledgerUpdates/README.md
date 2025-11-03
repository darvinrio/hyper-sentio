# Ledger Updates Loaders

This directory contains a modular structure for parsing and handling different types of ledger update transactions from the Hyperliquid API.

## Architecture

The ledger updates loader is organized using a registry pattern that allows for extensible parsing of different transaction types:

### Core Components

- **`base.ts`** - Core interfaces and the `DeltaParserRegistry` that manages all parsers
- **`index.ts`** - Main loader functions and parser registration
- **`examples.ts`** - Comprehensive examples and analysis functions

### Transaction Type Parsers

- **`basic-transactions.ts`** - Deposit and withdraw transactions
- **`vault-transactions.ts`** - Vault deposit and withdraw transactions
- **`transfer-transactions.ts`** - Internal transfers, account class transfers, and spot transfers
- **`staking-gas-transactions.ts`** - Staking transfers and account activation gas payments

## Usage

### Basic Usage

```typescript
import { getUserLedgerUpdates } from "./ledger-updates/index.js";

const updates = await getUserLedgerUpdates("0x123...", {
  timeout: 15000,
});

console.log(`Loaded ${updates.length} ledger updates`);
```

### Filtering by Transaction Type

```typescript
import {
  getUserLedgerUpdates,
  filterLedgerUpdatesByType,
} from "./ledger-updates/index.js";

const allUpdates = await getUserLedgerUpdates("0x123...");

// Filter for just deposits
const deposits = filterLedgerUpdatesByType(allUpdates, "deposit");

// Filter for vault transactions
const vaultDeposits = filterLedgerUpdatesByType(allUpdates, "vaultDeposit");
const vaultWithdrawals = filterLedgerUpdatesByType(allUpdates, "vaultWithdraw");
```

### Running Analysis

```typescript
import {
  demonstrateLedgerUpdates,
  analyzeLedgerUpdatePatterns,
} from "./ledger-updates/examples.js";

// Comprehensive demonstration
await demonstrateLedgerUpdates("0x123...");

// Pattern analysis
const analysis = await analyzeLedgerUpdatePatterns("0x123...");
console.log("Transaction patterns:", analysis);
```

### Getting Supported Types

```typescript
import { getSupportedLedgerUpdateTypes } from "./ledger-updates/index.js";

const supportedTypes = getSupportedLedgerUpdateTypes();
console.log("Supported transaction types:", supportedTypes);
// Output: ['deposit', 'withdraw', 'vaultDeposit', 'vaultWithdraw', ...]
```

## Supported Transaction Types

| Type                   | Description                          | Parser File                   |
| ---------------------- | ------------------------------------ | ----------------------------- |
| `deposit`              | USDC deposits from Arbitrum          | `basic-transactions.ts`       |
| `withdraw`             | USDC withdrawals to Arbitrum         | `basic-transactions.ts`       |
| `vaultDeposit`         | Deposits to vaults                   | `vault-transactions.ts`       |
| `vaultWithdraw`        | Withdrawals from vaults              | `vault-transactions.ts`       |
| `internalTransfer`     | Transfers between users              | `transfer-transactions.ts`    |
| `accountClassTransfer` | Transfers between Spot/Perp accounts | `transfer-transactions.ts`    |
| `spotTransfer`         | Spot token transfers                 | `transfer-transactions.ts`    |
| `cStakingTransfer`     | Staking/unstaking operations         | `staking-gas-transactions.ts` |
| `accountActivationGas` | Gas payments for account activation  | `staking-gas-transactions.ts` |

## Adding New Transaction Types

To add support for a new transaction type:

1. Create a new parser class implementing `DeltaParser<YourTransactionType>`
2. Add it to an appropriate parser file (or create a new one)
3. Register it in `index.ts` with `DeltaParserRegistry.register(new YourParser())`
4. Add the corresponding TypeScript interface to the core types

Example:

```typescript
// In your-new-transactions.ts
export class YourNewTxParser implements DeltaParser<YourNewTx> {
  canParse(type: string): boolean {
    return type === "yourNewType";
  }

  parse(delta: any): YourNewTx | null {
    return {
      type: "yourNewType",
      // ... parse your fields
    };
  }
}

// In index.ts
import { YourNewTxParser } from "./your-new-transactions.js";
DeltaParserRegistry.register(new YourNewTxParser());
```

## Error Handling

The modular design includes comprehensive error handling:

- Invalid transaction types are logged as warnings and skipped
- Parsing errors for individual transactions don't stop the entire load
- Each parser handles its own validation and error cases
- The main loader continues processing even if some transactions fail to parse

## Performance Considerations

- Parsers are registered once at module load time
- The registry uses a simple linear search for parser lookup
- Individual parsing functions are optimized for the expected data structures
- Failed parses are logged but don't create exceptions that could stop processing
