import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useActiveLocation } from './useActiveLocation'
import { useGeolocation, type GeolocationState } from './useGeolocation'
import type { Location } from '../types/location'

vi.mock('./useGeolocation', () => ({
  useGeolocation: vi.fn(),
}))

const mockUseGeolocation = vi.mocked(useGeolocation)

function setGeolocation(state: GeolocationState) {
  mockUseGeolocation.mockReturnValue(state)
}

const AUTO_LOCATION: Location = { latitude: 52.2297, longitude: 21.0122, source: 'geolocation' }
const MANUAL_LOCATION: Location = { latitude: 10, longitude: 10, source: 'manual' }

describe('useActiveLocation', () => {
  it('is pending while geolocation is pending', () => {
    setGeolocation({ status: 'pending' })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current.status).toBe('pending')
  })

  // AC-1 (US-003 AC1): granted geolocation flows straight to the active
  // location, no manual form shown
  it('is active with the geolocation-sourced location when granted', () => {
    setGeolocation({ status: 'granted', location: AUTO_LOCATION })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current).toMatchObject({ status: 'active', location: AUTO_LOCATION })
  })

  // AC-2 (US-004 AC1): denied/unsupported geolocation automatically shows the manual form
  it('needs manual entry when geolocation is denied, carrying the error reason', () => {
    setGeolocation({ status: 'denied', reason: 'position-unavailable' })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current).toMatchObject({
      status: 'needs-manual',
      geolocationErrorReason: 'position-unavailable',
    })
  })

  it('needs manual entry when geolocation is unsupported', () => {
    setGeolocation({ status: 'unsupported' })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current.status).toBe('needs-manual')
  })

  // AC-4 (US-004 AC4): a visible action switches to manual entry even after
  // auto-detection succeeded
  it('switches from an active geolocation to needing manual entry on request', () => {
    setGeolocation({ status: 'granted', location: AUTO_LOCATION })

    const { result } = renderHook(() => useActiveLocation())
    expect(result.current.status).toBe('active')

    act(() => {
      if (result.current.status === 'active') {
        result.current.requestManualEntry()
      }
    })

    expect(result.current.status).toBe('needs-manual')
  })

  // Submitting the manual form makes that location active
  it('becomes active with the manual location once submitted', () => {
    setGeolocation({ status: 'denied', reason: 'permission-denied' })

    const { result } = renderHook(() => useActiveLocation())
    expect(result.current.status).toBe('needs-manual')

    act(() => {
      if (result.current.status === 'needs-manual') {
        result.current.setManualLocation(MANUAL_LOCATION)
      }
    })

    expect(result.current).toMatchObject({ status: 'active', location: MANUAL_LOCATION })
  })
})
