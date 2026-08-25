import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useZeroHourClock } from './useZeroHourClock'
import { getSunrise } from '../lib/sunrise'
import type { Location } from '../types/location'

vi.mock('../lib/sunrise', () => ({
  getSunrise: vi.fn(),
}))

const mockGetSunrise = vi.mocked(getSunrise)
const LOCATION: Location = { latitude: 52.2297, longitude: 21.0122, source: 'geolocation' }

// A stable 04:00 UTC sunrise every day (24h day length) — variable day-length
// math is already covered by zeroHourTime.test.ts; this suite tests ticking.
function stableSunrise(_lat: number, _lon: number, date: Date): Date {
  const sunrise = new Date(date)
  sunrise.setUTCHours(4, 0, 0, 0)
  return sunrise
}

beforeEach(() => {
  vi.useFakeTimers()
  mockGetSunrise.mockImplementation(stableSunrise)
})

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
})

describe('useZeroHourClock', () => {
  // Loading state (no location yet)
  it('is loading when there is no location', () => {
    const { result } = renderHook(() => useZeroHourClock(null))

    expect(result.current.status).toBe('loading')
  })

  // No-sunrise state (US-006)
  it('is no-sunrise when getSunrise returns null', () => {
    mockGetSunrise.mockReturnValue(null)

    const { result } = renderHook(() => useZeroHourClock(LOCATION))

    expect(result.current.status).toBe('no-sunrise')
  })

  // AC-1 (US-002 AC1): ticks at least once per second
  it('advances elapsed time by 1s per second that passes', () => {
    vi.setSystemTime(new Date('2026-06-21T06:00:00.000Z')) // 2h after sunrise

    const { result } = renderHook(() => useZeroHourClock(LOCATION))

    expect(result.current).toMatchObject({
      status: 'active',
      elapsedMs: 2 * 60 * 60 * 1000,
      sunriseTime: new Date('2026-06-21T04:00:00.000Z'),
    })

    act(() => {
      vi.advanceTimersByTime(3000)
    })

    expect(result.current).toMatchObject({
      status: 'active',
      elapsedMs: 2 * 60 * 60 * 1000 + 3000,
    })
  })

  // AC-3 (US-002 AC3): recomputes from the real clock on every tick, so
  // after an unexpected clock jump (e.g. the tab was backgrounded) the
  // display converges to the exact true elapsed time — not an
  // approximation built by accumulating a fixed per-tick increment, which
  // would not land on this arbitrary, non-tick-aligned value.
  it('converges to the exact true elapsed time after a clock jump, with no residual drift', () => {
    const sunrise = new Date('2026-06-21T04:00:00.000Z')
    vi.setSystemTime(new Date('2026-06-21T06:00:00.000Z'))
    const { result } = renderHook(() => useZeroHourClock(LOCATION))
    expect(result.current).toMatchObject({ elapsedMs: 2 * 60 * 60 * 1000 })

    vi.setSystemTime(new Date('2026-06-21T06:00:07.250Z'))
    act(() => {
      vi.advanceTimersByTime(8000)
    })

    const trueElapsedMs = Date.now() - sunrise.getTime()
    expect(result.current).toMatchObject({ status: 'active', elapsedMs: trueElapsedMs })
  })
})
