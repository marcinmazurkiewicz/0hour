import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useActiveLocation } from './useActiveLocation'
import { useGeolocation, type GeolocationState } from './useGeolocation'
import type { Location } from '../types/location'

vi.mock('./useGeolocation', () => ({
  useGeolocation: vi.fn(),
}))

const mockUseGeolocation = vi.mocked(useGeolocation)

function setGeolocation(state: GeolocationState, request = vi.fn()) {
  mockUseGeolocation.mockReturnValue({ state, request })
  return request
}

const AUTO_LOCATION: Location = { latitude: 52.2297, longitude: 21.0122, source: 'geolocation' }
const MANUAL_LOCATION: Location = { latitude: 10, longitude: 10, source: 'manual' }

describe('useActiveLocation', () => {
  // Default landing state: no geolocation attempt has been made yet, and
  // none happens automatically — the caller must invoke requestGeolocation().
  it('needs manual entry from the start, with no error and a requestGeolocation action, and never calls request() itself', () => {
    const request = setGeolocation({ status: 'idle' })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current).toMatchObject({
      status: 'needs-manual',
      geolocationErrorReason: undefined,
    })
    expect(
      result.current.status === 'needs-manual' ? result.current.requestGeolocation : null,
    ).toBeInstanceOf(Function)
    expect(request).not.toHaveBeenCalled()
  })

  it('is pending while geolocation is pending', () => {
    setGeolocation({ status: 'pending' })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current.status).toBe('pending')
  })

  it('is active with the geolocation-sourced location when granted', () => {
    setGeolocation({ status: 'granted', location: AUTO_LOCATION })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current).toMatchObject({ status: 'active', location: AUTO_LOCATION })
  })

  it('needs manual entry when geolocation is denied, carrying the error reason', () => {
    setGeolocation({ status: 'denied', reason: 'position-unavailable' })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current).toMatchObject({
      status: 'needs-manual',
      geolocationErrorReason: 'position-unavailable',
    })
  })

  it('needs manual entry with requestGeolocation set to null when unsupported', () => {
    setGeolocation({ status: 'unsupported' })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current).toMatchObject({ status: 'needs-manual', requestGeolocation: null })
  })

  // Insecure context is structural (retrying can't help), unlike a real
  // permission denial — so the button is hidden here too, not just the
  // error explained.
  it('needs manual entry with requestGeolocation set to null when the context is insecure', () => {
    setGeolocation({ status: 'denied', reason: 'insecure-context' })

    const { result } = renderHook(() => useActiveLocation())

    expect(result.current).toMatchObject({
      status: 'needs-manual',
      requestGeolocation: null,
      geolocationErrorReason: 'insecure-context',
    })
  })

  it('requestGeolocation calls the underlying request()', () => {
    const request = setGeolocation({ status: 'idle' })

    const { result } = renderHook(() => useActiveLocation())

    act(() => {
      if (result.current.status === 'needs-manual') {
        result.current.requestGeolocation?.()
      }
    })

    expect(request).toHaveBeenCalledTimes(1)
  })

  // A visible action switches to manual entry even after auto-detection succeeded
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

  // A manually-entered location doesn't linger and shadow a fresh
  // geolocation grant requested afterwards.
  it('clears a previously submitted manual location when geolocation is requested again', () => {
    const request = setGeolocation({ status: 'idle' })

    const { result, rerender } = renderHook(() => useActiveLocation())

    act(() => {
      if (result.current.status === 'needs-manual') {
        result.current.setManualLocation(MANUAL_LOCATION)
      }
    })
    expect(result.current).toMatchObject({ status: 'active', location: MANUAL_LOCATION })

    act(() => {
      if (result.current.status === 'active') {
        result.current.requestManualEntry()
      }
    })
    act(() => {
      if (result.current.status === 'needs-manual') {
        result.current.requestGeolocation?.()
      }
    })
    expect(request).toHaveBeenCalledTimes(1)

    setGeolocation({ status: 'granted', location: AUTO_LOCATION }, request)
    rerender()

    expect(result.current).toMatchObject({ status: 'active', location: AUTO_LOCATION })
  })
})
