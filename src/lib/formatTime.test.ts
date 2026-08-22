import { describe, expect, it } from 'vitest'
import { formatTimeOfDay } from './formatTime'

describe('formatTimeOfDay', () => {
  it('formats a Date as zero-padded local HH:MM:SS', () => {
    const date = new Date(2026, 5, 21, 6, 5, 3)

    expect(formatTimeOfDay(date)).toBe('06:05:03')
  })

  it('pads midnight correctly', () => {
    const date = new Date(2026, 5, 21, 0, 0, 0)

    expect(formatTimeOfDay(date)).toBe('00:00:00')
  })
})
