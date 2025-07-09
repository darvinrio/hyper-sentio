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
 * @param strike - Strike price (as bigint) in UQ128.128 format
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

/**
 * Converts Timeswap V2 sqrtInterestRate to Annual Percentage Rate (APR)
 * @param sqrtInterestRate - Square root of interest rate per second in UQ16.144 format
 * @returns APR as a percentage (e.g., 1.02 for 1.02%)
 */
function sqrtInterestRateToAPR(sqrtInterestRate: bigint): number {
  // UQ16.144 format: 16 bits integer, 144 bits fractional
  const Q144 = 2n ** 144n;

  // Convert from UQ16.144 fixed-point to decimal
  const sqrtRateDecimal = Number(sqrtInterestRate) / Number(Q144);

  // Square to get actual interest rate per second
  const interestRatePerSecond = sqrtRateDecimal ** 2;

  // Convert to APR (seconds per year × 100 for percentage)
  const SECONDS_PER_YEAR = 31536000; // 365 * 24 * 60 * 60
  const APR = interestRatePerSecond * SECONDS_PER_YEAR * 100;

  return APR;
}

// Export the function for use in other modules
export { convertStrike, sqrtInterestRateToAPR };
