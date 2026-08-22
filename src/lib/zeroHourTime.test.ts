import { describe, expect, it } from 'vitest'
import { computeZeroHourTime, formatElapsed } from './zeroHourTime'

describe('computeZeroHourTime', () => {
  // AC-1 (US-001 AC1): at the exact moment of sunrise, elapsed time is 00:00:00
  it('has zero elapsed time at the exact moment of sunrise', () => {
    const sunrise = new Date('2026-06-21T04:00:00Z')
    const next = new Date('2026-06-22T03:58:00Z')

    const result = computeZeroHourTime(sunrise, sunrise, next)

    expect(result.elapsedMs).toBe(0)
    expect(formatElapsed(result.elapsedMs)).toBe('00:00:00')
  })

  // AC-2 (US-001 AC2): N hours/M minutes after sunrise is computed correctly
  it('computes elapsed time N hours and M minutes after sunrise', () => {
    const sunrise = new Date('2026-06-21T04:00:00Z')
    const now = new Date('2026-06-21T06:30:00Z') // 2h30m later
    const next = new Date('2026-06-22T03:58:00Z')

    const result = computeZeroHourTime(now, sunrise, next)

    expect(result.elapsedMs).toBe((2 * 60 + 30) * 60 * 1000)
    expect(formatElapsed(result.elapsedMs)).toBe('02:30:00')
  })

  // AC-3/AC-4 (US-001 AC4): day length reflects the actual sunrise-to-sunrise
  // interval, not a hardcoded 24h — tested both longer and shorter than 24h.
  it('derives a day length longer than 24h from the actual sunrise interval', () => {
    const today = new Date('2026-06-21T04:00:00Z')
    const tomorrow = new Date('2026-06-22T04:20:00Z') // 24h20m later

    const result = computeZeroHourTime(today, today, tomorrow)

    expect(result.dayLengthMs).toBe((24 * 60 + 20) * 60 * 1000)
    expect(result.dayLengthMs).toBeGreaterThan(24 * 60 * 60 * 1000)
  })

  it('derives a day length shorter than 24h from the actual sunrise interval', () => {
    const today = new Date('2026-12-21T07:45:00Z')
    const tomorrow = new Date('2026-12-22T07:35:00Z') // 23h50m later

    const result = computeZeroHourTime(today, today, tomorrow)

    expect(result.dayLengthMs).toBe((23 * 60 + 50) * 60 * 1000)
    expect(result.dayLengthMs).toBeLessThan(24 * 60 * 60 * 1000)
  })

  it('throws when nextSunrise is not after previousSunrise', () => {
    const sunrise = new Date('2026-06-21T04:00:00Z')

    expect(() => computeZeroHourTime(sunrise, sunrise, sunrise)).toThrow(RangeError)
  })

  it('throws when now is before previousSunrise', () => {
    const previousSunrise = new Date('2026-06-21T04:00:00Z')
    const now = new Date('2026-06-21T03:00:00Z')
    const next = new Date('2026-06-22T04:00:00Z')

    expect(() => computeZeroHourTime(now, previousSunrise, next)).toThrow(RangeError)
  })
})

describe('formatElapsed', () => {
  it('pads hours, minutes, and seconds to two digits', () => {
    expect(formatElapsed(5 * 1000)).toBe('00:00:05')
    expect(formatElapsed(9 * 60 * 60 * 1000 + 5 * 60 * 1000 + 3 * 1000)).toBe('09:05:03')
  })
})
