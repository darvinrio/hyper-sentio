import { BigDecimal } from "@sentio/sdk";

/**
 * Converts a BigDecimal to a regular JavaScript number with specified decimal places.
 *
 * @param n - The BigDecimal value to convert
 * @param d - The number of decimal places to round to (default: 4)
 * @returns The converted number with the specified decimal precision
 *
 * @example
 * ```
 * const bigDecimalValue = new BigDecimal("123.456789");
 * const result = bigD2Num(bigDecimalValue, 2); // Returns 123.46
 * const defaultResult = bigD2Num(bigDecimalValue); // Returns 123.4568 (4 decimal places)
 * ```
 *
 * @remarks
 * - This function may lose precision for very large numbers due to JavaScript's number limitations
 * - The decimal places are rounded, not truncated
 * - Consider the trade-offs between precision and performance when choosing decimal places
 */
export function bigD2Num(n: BigDecimal, d: number = 4): number {
  return n.decimalPlaces(d).toNumber();
}
