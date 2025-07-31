import { EthChainId, EthContext, getProvider } from "@sentio/sdk/eth";
import { estimateBlockNumberAtDate } from "@sentio/sdk/utils";
import { GroupedPoints, PointOutput, TokenConfig } from "./types.js";
import { Token } from "@uniswap/sdk-core";

/**
 * Retrieves the block number for a specified Ethereum chain at a given timestamp.
 *
 * If the target chain matches the current context and the timestamps are within the specified tolerance,
 * it short-circuits and returns the context's block number for efficiency.
 * Otherwise, it estimates the block number at the specified timestamp using a provider.
 *
 * @param ctx - The Ethereum context containing chain and block information.
 * @param targetChainId - The chain ID of the target Ethereum network (e.g., EthChainId.ETHEREUM).
 * @param targetTimestamp - The date and time for which to estimate the block number. Defaults to the context's timestamp.
 * @param startBlock - The block number to start the estimation from (useful for optimization). Defaults to 0.
 * @param timestampTolerance - Tolerance in milliseconds for considering timestamps equal (e.g., for minor rounding differences). Defaults to 12000 (12 seconds) if the context chain is Ethereum mainnet, or 1000 (1 second) otherwise.
 * @returns A promise that resolves to the estimated block number at the specified timestamp on the target chain.
 * @throws {Error} If block estimation fails (e.g., undefined result from provider) or a network error occurs. The error includes details like the target chain, timestamp, start block, and current context for debugging.
 *
 * @example
 * // Example 1: Get the block number for Ethereum mainnet at a specific date
 * const blockNumber = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM, new Date("2024-01-01T00:00:00Z"));
 *
 * @example
 * // Example 2: Get the block number for Swell mainnet at the current context timestamp (uses default)
 * const swellBlock = await getChainBlockAtTimestamp(ctx, EthChainId.SWELL_MAINNET);
 *
 * @example
 * // Example 3: Start estimation from a known block for faster results
 * const blockNumber = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM, new Date(), 10000000);
 *
 * @example
 * // Example 4: Use the default tolerance matching Ethereum's ~12-second block time for approximate timestamp matches (assuming context chain is Ethereum)
 * const approxTimestamp = new Date(ctx.timestamp.getTime() + 6000); // 6 seconds off from context timestamp
 * const blockNumber = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM, approxTimestamp, 0); // Tolerance defaults to 12000
 */
export async function getChainBlockAtTimestamp(
  ctx: EthContext,
  targetChainId: EthChainId,
  targetTimestamp: Date = ctx.timestamp,
  startBlock: number = 0,
  timestampTolerance: number = ctx.chainId === EthChainId.ETHEREUM
    ? 12000
    : 1000, // 1 second in milliseconds
): Promise<number> {
  if (
    ctx.chainId === targetChainId &&
    Math.abs(ctx.timestamp.getTime() - targetTimestamp.getTime()) <
      timestampTolerance
  ) {
    return ctx.blockNumber;
  }
  const provider = getProvider(targetChainId);
  const block = await estimateBlockNumberAtDate(
    provider,
    targetTimestamp,
    startBlock,
  );
  if (block === undefined) {
    throw new Error(
      `Failed to estimate block number for chain ${targetChainId} at timestamp ${targetTimestamp.toISOString()} ` +
        `(started from block ${startBlock}, with timestampTolerance ${timestampTolerance}). ` +
        `Current context: chain ${ctx.chainId}, block ${ctx.blockNumber}, tx ${ctx.transactionHash || "none"}`,
    );
  }
  return block;
}

export function groupAndSumPoints(points: PointOutput[]): GroupedPoints[] {
  const groupedMap = new Map<string, GroupedPoints>();

  points.forEach((point) => {
    const key = `${point.pointId}`;

    if (groupedMap.has(key)) {
      const existing = groupedMap.get(key)!;
      existing.totalPointsEarned = existing.totalPointsEarned.plus(
        point.pointsEarned,
      );
      existing.totalPointSpeed = existing.totalPointSpeed.plus(
        point.pointSpeed,
      );
    } else {
      groupedMap.set(key, {
        pointId: point.pointId,
        totalPointsEarned: point.pointsEarned,
        totalPointSpeed: point.pointSpeed,
      });
    }
  });

  return Array.from(groupedMap.values());
}

/**
 * Type guard function to determine if an object matches the TokenConfig interface.
 *
 * @param obj - Object to check
 * @returns True if object is a valid TokenConfig
 *
 * @private
 */
export function isTokenConfig(obj: any): obj is TokenConfig {
  return (
    obj &&
    typeof obj === "object" &&
    "token" in obj &&
    "points" in obj &&
    obj.token instanceof Token &&
    Array.isArray(obj.points)
  );
}

/**
 * Converts a Unix timestamp (as a bigint, in seconds) to a UTC datetime string
 * in 'YYYY-MM-DD HH:mm:ss' format. The API requires this specific format in UTC[1].
 *
 * @param unixTimestamp The Unix timestamp in seconds, as a bigint.
 * @returns The formatted date-time string.
 */
export function formatUnixTimestamp(unixTimestamp: bigint): string {
  // The Date constructor requires the timestamp in milliseconds as a `number`.
  // First, multiply the bigint timestamp by 1000n to get milliseconds as a bigint.
  const timestampInMs = unixTimestamp * 1000n;

  // Then, convert the bigint millisecond value to a `number`.
  // This is safe as current timestamps are far from Number.MAX_SAFE_INTEGER.
  const date = new Date(Number(timestampInMs));

  // toISOString() returns a string like 'YYYY-MM-DDTHH:mm:ss.sssZ'.
  // We slice the first 19 characters and replace 'T' with a space to match the
  // required 'YYYY-MM-DD HH:mm:ss' format[1].
  const formattedString = date.toISOString().slice(0, 19).replace("T", " ");

  return formattedString;
}

/**
 * Finds the timestamp for the beginning of the hour for a given Unix timestamp.
 * This version operates on bigints to handle large numbers and maintain precision.
 *
 * @param unixTimestamp The input Unix timestamp as a bigint, in seconds.
 * @returns The Unix timestamp for the start of the hour, also as a bigint.
 */
export function getStartOfHourTimestamp(unixTimestamp: bigint): bigint {
  // To perform arithmetic with a bigint, the other operands must also be bigints.
  // We use the 'n' suffix to create a bigint literal for 3600.
  const secondsInHour = 3600n;

  // The modulo operator (%) works natively with two bigints.
  // This calculates the number of seconds that have passed since the last full hour.
  const secondsPastTheHour = unixTimestamp % secondsInHour;

  // Subtraction of two bigints is also a native operation.
  // The result is the timestamp for the precise start of the hour.
  const startOfHourTimestamp = unixTimestamp - secondsPastTheHour;

  return startOfHourTimestamp;
}
