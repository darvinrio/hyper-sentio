import { EthContext } from "@sentio/sdk/eth";
import { TimeInterval } from "../core_types/time-interval.js";

/**
 * Generates a list of TimeInterval events with specified spacing between start and end times
 *
 * @param ctx - The Ethereum context
 * @param startTime - Start time in milliseconds
 * @param endTime - End time in milliseconds
 * @param intervalHours - Interval spacing in hours (default: 4)
 * @returns Array of TimeInterval events
 */
export function getTimeIntervals(
  ctx: EthContext,
  startTime: number,
  endTime: number,
  intervalHours: number = 4,
): TimeInterval[] {
  const intervals: TimeInterval[] = [];
  const intervalMs = intervalHours * 60 * 60 * 1000; // Convert hours to milliseconds

  // Start from the first interval after startTime
  let currentTime = startTime;

  while (currentTime <= endTime) {
    intervals.push({
      name: "TimeInterval",
      time: currentTime,
    });
    currentTime += intervalMs;
  }

  return intervals;
}
