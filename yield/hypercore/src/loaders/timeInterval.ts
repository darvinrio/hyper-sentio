import { EthContext } from "@sentio/sdk/eth";
import { TimeInterval } from "../coreTypes/timeInterval.js";
import { Updates } from "../types.js";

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

/**
 * Generates time intervals based on all updates with logging
 * For initial load: creates intervals from min time in updates to current time
 * For recurring: just returns final interval at current time
 *
 * @param ctx - The Ethereum context
 * @param allUpdates - Array of all updates to analyze
 * @param isInitialLoad - Whether this is the initial load (true) or recurring (false)
 * @param intervalHours - Interval spacing in hours (default: 4)
 * @returns Array of TimeInterval events
 */
export function generateTimeIntervalsFromUpdates(
  ctx: EthContext,
  allUpdates: Updates[],
  isInitialLoad: boolean,
  intervalHours: number = 4,
): TimeInterval[] {
  const currentTime = Date.now();
  const finalInterval: TimeInterval = {
    name: "TimeInterval",
    time: currentTime,
  };

  if (!isInitialLoad || allUpdates.length === 0) {
    return [finalInterval];
  }

  const minTime = Math.min(...allUpdates.map((u) => u.time));

  ctx.eventLogger.emit("time_range", {
    minTime,
    maxTime: currentTime,
    minTimeDate: new Date(minTime).toISOString(),
    maxTimeDate: new Date(currentTime).toISOString(),
  });

  const intervals = getTimeIntervals(ctx, minTime, currentTime, intervalHours);

  ctx.eventLogger.emit("time_intervals_summary", {
    count: intervals.length,
    intervalHours,
  });

  return intervals;
}
