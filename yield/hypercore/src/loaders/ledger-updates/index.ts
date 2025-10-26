/**
 * Main user ledger updates loader
 */
import { HyperliquidApiClient, ApiRequestOptions } from "../api-client.js";
import { Tx } from "../../core_types/index.js";
import { UserLedgerUpdateApiResponse, DeltaParserRegistry } from "./base.js";

// Import and register all parsers
import { DepositTxParser, WithdrawTxParser } from "./basic-transactions.js";
import {
  VaultDepositTxParser,
  VaultWithdrawTxParser,
} from "./vault-transactions.js";
import {
  InternalTransferTxParser,
  AccountClassTransferTxParser,
  SpotTransferTxParser,
} from "./transfer-transactions.js";
import {
  CStakingTransferTxParser,
  AccountActivationGasTxParser,
} from "./staking-gas-transactions.js";
import { EthContext } from "@sentio/sdk/eth";

// Register all parsers
DeltaParserRegistry.register(new DepositTxParser());
DeltaParserRegistry.register(new WithdrawTxParser());
DeltaParserRegistry.register(new VaultDepositTxParser());
DeltaParserRegistry.register(new VaultWithdrawTxParser());
DeltaParserRegistry.register(new InternalTransferTxParser());
DeltaParserRegistry.register(new AccountClassTransferTxParser());
DeltaParserRegistry.register(new SpotTransferTxParser());
DeltaParserRegistry.register(new CStakingTransferTxParser());
DeltaParserRegistry.register(new AccountActivationGasTxParser());

/**
 * Fetch user ledger updates JSON data from the Hyperliquid API
 */
export async function getUserLedgerUpdatesJson(
  address: string,
  options: ApiRequestOptions = {},
): Promise<UserLedgerUpdateApiResponse[]> {
  return await HyperliquidApiClient.loadData<UserLedgerUpdateApiResponse>(
    "userNonFundingLedgerUpdates",
    address,
    {},
    options,
  );
}

/**
 * Parse raw API response to Tx type using the registry
 */
function parseLedgerUpdate(update: UserLedgerUpdateApiResponse): Tx | null {
  try {
    const delta = DeltaParserRegistry.parse(update.delta);
    if (!delta) {
      return null;
    }

    return {
      name: "Tx",
      time: Number(update.time),
      hash: update.hash,
      delta: delta,
    };
  } catch (error) {
    console.error("Error parsing ledger update:", error, update);
    return null;
  }
}

/**
 * Fetch user ledger updates and parse to TypeScript types
 */
export async function getUserLedgerUpdates(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions = {},
): Promise<Tx[]> {
  const rawUpdates = await getUserLedgerUpdatesJson(address, options);

  if (!rawUpdates || rawUpdates.length === 0) {
    console.warn(`No user ledger updates found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "ledgerUpdates",
      address: address,
      message: "No user ledger updates found",
    });
    return [];
  }

  const parsedUpdates: Tx[] = [];

  for (const update of rawUpdates) {
    const parsed = parseLedgerUpdate(update);
    if (parsed) {
      parsedUpdates.push(parsed);
    }
  }

  console.log(
    `Parsed ${parsedUpdates.length} user ledger updates for address ${address}`,
  );
  return parsedUpdates;
}

/**
 * Get information about supported ledger update types
 */
export function getSupportedLedgerUpdateTypes(): string[] {
  return DeltaParserRegistry.getSupportedTypes();
}

/**
 * Filter ledger updates by transaction type
 */
export function filterLedgerUpdatesByType<T extends Tx>(
  updates: Tx[],
  type: string,
): T[] {
  return updates.filter((update) => update.delta.type === type) as T[];
}

// Re-export examples
export {
  demonstrateLedgerUpdates,
  analyzeLedgerUpdatePatterns,
} from "./examples.js";
