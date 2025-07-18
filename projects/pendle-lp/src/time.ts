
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