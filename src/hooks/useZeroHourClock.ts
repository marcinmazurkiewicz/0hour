import { useEffect, useState } from 'react'
import { getSunrise } from '../lib/sunrise'
import { computeZeroHourTime } from '../lib/zeroHourTime'
import type { Location } from '../types/location'

export type ZeroHourClockState =
  | { status: 'loading' }
  | { status: 'no-sunrise' }
  | {
      status: 'active'
      systemTime: Date
      elapsedMs: number
      dayLengthMs: number
      sunriseTime: Date
    }

function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + days)
  return result
}

/** The sunrise that starts the current Zero Hour day, and the one that ends it. */
function getSunriseBracket(location: Location, now: Date): { previous: Date; next: Date } | null {
  const today = getSunrise(location.latitude, location.longitude, now)

  if (today !== null && now.getTime() < today.getTime()) {
    const previous = getSunrise(location.latitude, location.longitude, addDays(now, -1))
    return previous ? { previous, next: today } : null
  }

  if (today !== null) {
    const next = getSunrise(location.latitude, location.longitude, addDays(now, 1))
    return next ? { previous: today, next } : null
  }

  return null
}

/**
 * Ticks at least once per second, always recomputing from the real clock
 * (`new Date()`) rather than accumulating a fixed per-tick increment — so a
 * clock jump (e.g. the tab was backgrounded) is reflected immediately
 * instead of drifting (US-002 AC3).
 */
export function useZeroHourClock(location: Location | null): ZeroHourClockState {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  if (!location) {
    return { status: 'loading' }
  }

  const bracket = getSunriseBracket(location, now)
  if (!bracket) {
    return { status: 'no-sunrise' }
  }

  const { elapsedMs, dayLengthMs } = computeZeroHourTime(now, bracket.previous, bracket.next)

  return {
    status: 'active',
    systemTime: now,
    elapsedMs,
    dayLengthMs,
    sunriseTime: bracket.previous,
  }
}
