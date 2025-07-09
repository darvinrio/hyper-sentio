/**
 * Implements multiplication with division and optional rounding up
 * Equivalent to Solidity's FullMath.mulDiv function
 */
function mulDiv(
  a: bigint,
  b: bigint,
  denominator: bigint,
  roundUp: boolean,
): bigint {
  const product = a * b;
  const result = product / denominator;

  // If roundUp is true and there's a remainder, add 1
  if (roundUp && product % denominator !== 0n) {
    return result + 1n;
  }

  return result;
}

/**
 * Converts amounts between tokens using strike price
 * @param amount - Amount to convert (as bigint)
 * @param strike - Strike price (as bigint)
 * @param zeroToOne - Direction of conversion (true: token0 → token1, false: token1 → token0)
 * @param roundUp - Whether to round up the result
 * @returns Converted amount as bigint
 */
function convertStrike(
  amount: bigint,
  strike: bigint,
  zeroToOne: boolean = true,
  roundUp: boolean = true,
): bigint {
  const Q128 = 1n << 128n; // Equivalent to uint256(1) << 128 in Solidity

  if (zeroToOne) {
    // Convert from token0 to token1: (amount * strike) / Q128
    return mulDiv(amount, strike, Q128, roundUp);
  } else {
    // Convert from token1 to token0: (amount * Q128) / strike
    return mulDiv(amount, Q128, strike, roundUp);
  }
}

// Export the function for use in other modules
export { convertStrike };
