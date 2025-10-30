/**
 * Base types and interfaces for ledger updates
 */
import { EthContext } from "@sentio/sdk/eth";
import { LedgerUpdate } from "../../coreTypes/index.js";
import { LogLevel } from "@sentio/sdk";

/**
 * Raw API response interface for user ledger updates
 */
export interface UserLedgerUpdateApiResponse {
  time: number;
  hash: string;
  delta: {
    type: string;
    [key: string]: any;
  };
}

/**
 * Base parser interface for ledger update deltas
 */
export interface DeltaParser<T extends LedgerUpdate> {
  canParse(type: string): boolean;
  parse(delta: any): T | null;
}

/**
 * Registry for delta parsers
 */
export class DeltaParserRegistry {
  private static parsers: DeltaParser<any>[] = [];

  static register<T extends LedgerUpdate>(parser: DeltaParser<T>): void {
    this.parsers.push(parser);
  }

  static parse(ctx: EthContext, delta: any): LedgerUpdate | null {
    const parser = this.parsers.find((p) => p.canParse(delta.type));
    if (!parser) {
      console.warn(`No parser found for ledger update type: ${delta.type}`);
      ctx.eventLogger.emit("loader_warning", {
        loader: "ledgerUpdates",
        message: `No parser found for ledger update type: ${delta.type}`,
        severity: LogLevel.WARNING,
      });
      return null;
    }

    try {
      return parser.parse(delta);
    } catch (error) {
      console.error(`Error parsing ${delta.type}:`, error, delta);
      ctx.eventLogger.emit("loader_error", {
        loader: "ledgerUpdates",
        message: `Error parsing ${delta.type}: ${error}`,
        delta: JSON.stringify(delta),
        severity: LogLevel.ERROR,
      });
      return null;
    }
  }

  static getSupportedTypes(): string[] {
    return this.parsers
      .map((p) => {
        // Get the type from the parser by testing with a dummy object
        const testTypes = [
          "deposit",
          "withdraw",
          "vaultDeposit",
          "vaultWithdraw",
          "internalTransfer",
          "accountClassTransfer",
          "spotTransfer",
          "cStakingTransfer",
          "accountActivationGas",
        ];

        return testTypes.find((type) => p.canParse(type)) || "unknown";
      })
      .filter((type) => type !== "unknown");
  }
}
