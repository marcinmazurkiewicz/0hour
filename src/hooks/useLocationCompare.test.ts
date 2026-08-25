import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useLocationCompare } from './useLocationCompare'
import { useZeroHourClock } from './useZeroHourClock'

vi.mock('./useZeroHourClock', () => ({
  useZeroHourClock: vi.fn(() => ({ status: 'loading' })),
}))

const mockUseZeroHourClock = vi.mocked(useZeroHourClock)

describe('useLocationCompare', () => {
  it('starts with no locations picked, driving both clocks with null', () => {
    const { result } = renderHook(() => useLocationCompare())

    expect(result.current.locationA).toBeNull()
    expect(result.current.locationB).toBeNull()
    expect(mockUseZeroHourClock).toHaveBeenCalledWith(null)
  })

  it('setLocationA sets a manual-source location without touching B', () => {
    const { result } = renderHook(() => useLocationCompare())

    act(() => {
      result.current.setLocationA({ latitude: 52.2297, longitude: 21.0122 })
    })

    expect(result.current.locationA).toEqual({
      latitude: 52.2297,
      longitude: 21.0122,
      source: 'manual',
    })
    expect(result.current.locationB).toBeNull()
  })

  it('setLocationB sets a manual-source location without touching A', () => {
    const { result } = renderHook(() => useLocationCompare())

    act(() => {
      result.current.setLocationB({ latitude: 41.238, longitude: -85.855 })
    })

    expect(result.current.locationB).toEqual({
      latitude: 41.238,
      longitude: -85.855,
      source: 'manual',
    })
    expect(result.current.locationA).toBeNull()
  })

  it('drives clockA/clockB from useZeroHourClock keyed on each location', () => {
    mockUseZeroHourClock.mockImplementation((location) =>
      location ? { status: 'no-sunrise' } : { status: 'loading' },
    )
    const { result } = renderHook(() => useLocationCompare())

    act(() => {
      result.current.setLocationA({ latitude: 78, longitude: 15 })
    })

    expect(result.current.clockA).toEqual({ status: 'no-sunrise' })
    expect(result.current.clockB).toEqual({ status: 'loading' })
  })
})
