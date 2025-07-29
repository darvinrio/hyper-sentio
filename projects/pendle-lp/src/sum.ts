import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

// TO BE SHOWN ON ROWS
// Single total APR variant
export interface SingleTotalAprOutput {
  apr: number; // Can be negative (e.g., -5)
  aprType: "SINGLE";
}

// Range total APR variant (exactly 2 values)
export interface RangeTotalAprOutput {
  apr: [number, number]; // Can include negatives (e.g., [-5, 10])
  aprType: "RANGE";
}

export type TotalAprOutput = SingleTotalAprOutput | RangeTotalAprOutput;

// TO BE SHOWN ON HOVER

// Single breakdown APR variant
export interface SingleAprOutput {
  apr: number; // Can be negative (e.g., -5)
  aprType: "SINGLE";
  aprMetadata: string;
}

// Range breakdown APR variant (exactly 2 values)
export interface RangeAprOutput {
  apr: [number, number]; // Can include negatives (e.g., [-5, 10])
  aprType: "RANGE";
  aprMetadata: string;
}

export type AprOutput = SingleAprOutput | RangeAprOutput;

/**
 * Converts an array of APR outputs to a single total APR output by summing the values.
 *
 * For mixed types (single + range), it sums the lower bounds and upper bounds separately:
 * - Single values contribute to both lower and upper sums
 * - Range values contribute their respective bounds to lower and upper sums
 *
 * @param aprOutputs - Array of APR outputs to aggregate
 * @returns TotalAprOutput - Single APR if all inputs are single, Range APR if any ranges exist
 *
 * @example
 * // All single values
 * convertAprOutputArrayToTotal([
 *   { apr: 5, aprType: "SINGLE", aprMetadata: "id1" },
 *   { apr: 3, aprType: "SINGLE", aprMetadata: "id2" }
 * ])
 * // Returns: { apr: 8, aprType: "SINGLE" }
 *
 * @example
 * // Mixed single and range
 * convertAprOutputArrayToTotal([
 *   { apr: 5, aprType: "SINGLE", aprMetadata: "id1" },
 *   { apr: [2, 8], aprType: "RANGE", aprMetadata: "id2" }
 * ])
 * // Returns: { apr: [7, 13], aprType: "RANGE" }
 *
 * @example
 * // With negative values
 * convertAprOutputArrayToTotal([
 *   { apr: -2, aprType: "SINGLE", aprMetadata: "id1" },
 *   { apr: [1, 5], aprType: "RANGE", aprMetadata: "id2" }
 * ])
 * // Returns: { apr: [-1, 3], aprType: "RANGE" }
 *
 * @example
 * // Empty array
 * convertAprOutputArrayToTotal([])
 * // Returns: { apr: 0, aprType: "SINGLE" }
 */
export function sumAprOutputArray(aprOutputs: AprOutput[]): TotalAprOutput {
  if (aprOutputs.length === 0) {
    return { apr: 0, aprType: "SINGLE" };
  }

  let lowerSum = 0;
  let upperSum = 0;
  let hasRange = false;

  for (const aprOutput of aprOutputs) {
    if (aprOutput.aprType === "SINGLE") {
      // For single values, add to both lower and upper sums
      lowerSum += aprOutput.apr;
      upperSum += aprOutput.apr;
    } else {
      // For range values, add lower bound to lowerSum and upper bound to upperSum
      lowerSum += aprOutput.apr[0];
      upperSum += aprOutput.apr[1];
      hasRange = true;
    }
  }

  // If any range was encountered, return a range output
  if (hasRange) {
    return {
      apr: [lowerSum, upperSum],
      aprType: "RANGE",
    };
  } else {
    // If only single values, return a single output
    return {
      apr: lowerSum,
      aprType: "SINGLE",
    };
  }
}
