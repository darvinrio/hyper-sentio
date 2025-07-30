import { AprOutput, TotalAprOutput } from "./types.js";
/**
 * Converts an array of APR outputs to a single total APR output by summing the values.
 *
 * For mixed types (single + range), it sums the lower bounds and upper bounds separately:
 * - Single values contribute to both lower and upper sums
 * - Range values contribute their respective bounds to lower and upper sums
 *
 * @param aprOutputs - Array of APR outputs to aggregate
 * @returns {[TotalAprOutput]} - An array containing exactly one TotalAprOutput:
 *   • If all inputs are SINGLE, returns a SINGLE TotalAprOutput with the summed value.
 *   • If any input is RANGE, returns a RANGE TotalAprOutput with summed lower and upper bounds.
 *   This single-element array is returned to maintain backward compatibility.
 *
 * @example
 * // All single values
 * sumAprOutputArray([
 *   { apr: 5, aprType: "SINGLE", aprMetadata: "id1" },
 *   { apr: 3, aprType: "SINGLE", aprMetadata: "id2" }
 * ]);
 * // Returns: [{ apr: 8, aprType: "SINGLE" }]
 *
 * @example
 * // Mixed single and range
 * sumAprOutputArray([
 *   { apr: 5, aprType: "SINGLE", aprMetadata: "id1" },
 *   { apr: [2, 8], aprType: "RANGE", aprMetadata: "id2" }
 * ]);
 * // Returns: [{ apr: [7, 13], aprType: "RANGE" }]
 *
 * @example
 * // With negative values
 * sumAprOutputArray([
 *   { apr: -2, aprType: "SINGLE", aprMetadata: "id1" },
 *   { apr: [1, 5], aprType: "RANGE", aprMetadata: "id2" }
 * ]);
 * // Returns: [{ apr: [-1, 3], aprType: "RANGE" }]
 *
 * @example
 * // Empty array
 * sumAprOutputArray([]);
 * // Returns: [{ apr: 0, aprType: "SINGLE" }]
 */
export function sumAprOutputArray(aprOutputs: AprOutput[]): [TotalAprOutput] {
  if (aprOutputs.length === 0) {
    return [{ apr: 0, aprType: "SINGLE" }];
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
    return [
      {
        apr: [lowerSum, upperSum],
        aprType: "RANGE",
      },
    ];
  } else {
    return [
      {
        apr: lowerSum,
        aprType: "SINGLE",
      },
    ];
  }
}
