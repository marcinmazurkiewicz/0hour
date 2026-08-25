export interface ZeroHourComparison {
  /** Absolute difference between the two elapsed times, in milliseconds. */
  differenceMs: number
  /** Which side's Zero Hour Time is further along, or 'tied' if the two are exactly equal. */
  ahead: 'a' | 'b' | 'tied'
}

/** Compares two locations' elapsed Zero Hour Time (each from useZeroHourClock's 'active' state) at the same instant. */
export function compareZeroHourTime(elapsedMsA: number, elapsedMsB: number): ZeroHourComparison {
  if (elapsedMsA === elapsedMsB) {
    return { differenceMs: 0, ahead: 'tied' }
  }

  return {
    differenceMs: Math.abs(elapsedMsA - elapsedMsB),
    ahead: elapsedMsA > elapsedMsB ? 'a' : 'b',
  }
}
