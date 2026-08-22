export interface ZeroHourTimeResult {
  /** Time elapsed since the most recent sunrise ("zero hour"), in milliseconds. */
  elapsedMs: number
  /** Length of the current Zero Hour day (previousSunrise to nextSunrise), in milliseconds. */
  dayLengthMs: number
}

/**
 * Computes elapsed Zero Hour Time and the current day's length from the
 * sunrise that starts today's Zero Hour day and the one that starts the next.
 *
 * Zero Hour Time is real elapsed wall-clock time since sunrise — it is not
 * rescaled to fit a nominal 24h, which is why a day's length varies.
 */
export function computeZeroHourTime(
  now: Date,
  previousSunrise: Date,
  nextSunrise: Date,
): ZeroHourTimeResult {
  if (nextSunrise.getTime() <= previousSunrise.getTime()) {
    throw new RangeError('nextSunrise must be after previousSunrise')
  }
  if (now.getTime() < previousSunrise.getTime()) {
    throw new RangeError('now must not be before previousSunrise')
  }

  return {
    elapsedMs: now.getTime() - previousSunrise.getTime(),
    dayLengthMs: nextSunrise.getTime() - previousSunrise.getTime(),
  }
}

/** Formats a millisecond duration as HH:MM:SS (hours are not clamped to 24). */
export function formatElapsed(elapsedMs: number): string {
  const totalSeconds = Math.floor(elapsedMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}
