/**
 * Base API client for Hyperliquid API interactions
 */
import { EthContext } from "@sentio/sdk/eth";
import { LogLevel } from "@sentio/sdk";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ApiRequestOptions {
  useCache?: boolean;
  timeout?: number;
}

/**
 * Base API client for making requests to Hyperliquid API
 */
export class HyperliquidApiClient {
  private static readonly BASE_URL = "https://api-ui.hyperliquid.xyz/info";
  private static readonly DEFAULT_HEADERS = {
    Accept: "*/*",
    "Content-Type": "application/json",
  };

  /**
   * Make a POST request to the Hyperliquid API
   */
  static async makeRequest<T>(
    ctx: EthContext,
    payload: Record<string, any>,
    options: ApiRequestOptions = {},
  ): Promise<ApiResponse<T>> {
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
      console.error("API request failed:", errorMessage);
      ctx.eventLogger.emit("loader_error", {
        loader: "apiClient",
        message: `API request failed: ${errorMessage}`,
        severity: LogLevel.ERROR,
      });
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Generic loader function template
   */
  static async loadData<T>(
    ctx: EthContext,
    type: string,
    user: string,
    additionalParams: Record<string, any> = {},
    options: ApiRequestOptions = {},
  ): Promise<T[]> {
    const payload = {
      type,
      user,
      ...additionalParams,
    };

    const response = await this.makeRequest<T[]>(ctx, payload, options);

    if (!response.success) {
      throw new Error(`Failed to fetch ${type} for ${user}: ${response.error}`);
    }

    return response.data || [];
  }
}
