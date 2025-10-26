/**
 * Explorer (user details) loader functions
 */
import { ApiRequestOptions } from "./api-client.js";
import { UpdateLeverage } from "../core_types/index.js";
import { EthContext } from "@sentio/sdk/eth";

/**
 * Raw API response interface for explorer user details
 */
interface ExplorerApiResponse {
  txs: Array<{
    time: number;
    user: string;
    block: number;
    hash: string;
    error?: string | null;
    action: {
      type: string;
      asset?: number;
      isCross?: boolean;
      leverage?: number;
      [key: string]: any;
    };
  }>;
}

/**
 * Explorer API client - uses different endpoint
 */
class ExplorerApiClient {
  private static readonly BASE_URL = "https://rpc.hyperliquid.xyz/explorer";
  private static readonly DEFAULT_HEADERS = {
    Accept: "*/*",
    "Content-Type": "application/json",
  };

  /**
   * Make a POST request to the Hyperliquid Explorer API
   */
  static async makeRequest<T>(
    payload: Record<string, any>,
    options: ApiRequestOptions = {},
  ): Promise<{ success: boolean; data?: T; error?: string }> {
    const { timeout = 10000 } = options;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(this.BASE_URL, {
        method: "POST",
        headers: this.DEFAULT_HEADERS,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Explorer API request failed:", errorMessage);
      return { success: false, error: errorMessage };
    }
  }
}

/**
 * Fetch user details JSON data from the Hyperliquid Explorer API
 */
export async function getUserExplorerJson(
  address: string,
  options: ApiRequestOptions & { filtered?: boolean } = {},
): Promise<ExplorerApiResponse> {
  const { filtered = true, ...apiOptions } = options;

  const payload = {
    type: "userDetails",
    user: address,
  };

  const response = await ExplorerApiClient.makeRequest<ExplorerApiResponse>(
    payload,
    apiOptions,
  );

  if (!response.success) {
    throw new Error(
      `Failed to fetch user details for ${address}: ${response.error}`,
    );
  }

  let result = response.data || { txs: [] };

  // Filter out certain transaction types if requested
  if (filtered) {
    const filteredTxTypes = ["evmRawTx"];
    result.txs = result.txs.filter(
      (tx) => !filteredTxTypes.includes(tx.action?.type || ""),
    );
  }

  return result;
}

/**
 * Parse raw API response to UpdateLeverage type
 */
function parseUpdateLeverage(tx: any): UpdateLeverage | null {
  try {
    const action = tx.action || {};

    if (action.type !== "updateLeverage") {
      return null;
    }

    return {
      name: "updateLeverage",
      time: Number(tx.time),
      user: tx.user,
      asset: Number(action.asset),
      isCross: Boolean(action.isCross),
      leverage: Number(action.leverage),
      block: Number(tx.block),
      hash: tx.hash,
      error: tx.error || null,
    };
  } catch (error) {
    console.error("Error parsing UpdateLeverage:", error, tx);
    return null;
  }
}

/**
 * Fetch user explorer data and parse to TypeScript types
 * Currently only supports UpdateLeverage transactions
 */
export async function getUserExplorer(
  ctx: EthContext,
  address: string,
  options: ApiRequestOptions & { filtered?: boolean } = {},
): Promise<UpdateLeverage[]> {
  const explorerData = await getUserExplorerJson(address, options);

  const txs = explorerData.txs || [];

  if (txs.length === 0) {
    console.warn(`No transactions found for address ${address}`);
    ctx.eventLogger.emit("loader_warning", {
      loader: "explorer",
      address: address,
      message: "No transactions found",
    });
    return [];
  }

  const parsedUpdates: UpdateLeverage[] = [];

  for (const tx of txs) {
    // Currently only handling updateLeverage transactions
    if (tx.action?.type === "updateLeverage") {
      const parsed = parseUpdateLeverage(tx);
      if (parsed) {
        parsedUpdates.push(parsed);
      }
    }
  }

  console.log(
    `Parsed ${parsedUpdates.length} update leverage transactions for address ${address}`,
  );
  return parsedUpdates;
}
