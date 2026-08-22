import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useGeolocation } from './useGeolocation'

function stubGeolocation(geolocation: Geolocation | undefined) {
  Object.defineProperty(navigator, 'geolocation', {
    value: geolocation,
    configurable: true,
  })
}

afterEach(() => {
  stubGeolocation(undefined)
})

describe('useGeolocation', () => {
  // AC-1 (US-003 AC2): pending while awaiting the browser's response
  it('starts in the pending state', () => {
    stubGeolocation({
      getCurrentPosition: vi.fn(),
    } as unknown as Geolocation)

    const { result } = renderHook(() => useGeolocation())

    expect(result.current.status).toBe('pending')
  })

  // AC-2 (US-003 AC1): on grant, exposes coordinates with source geolocation
  it('transitions to granted with the location on success', async () => {
    stubGeolocation({
      getCurrentPosition: vi.fn((success: PositionCallback) => {
        success({
          coords: { latitude: 52.2297, longitude: 21.0122 },
        } as GeolocationPosition)
      }),
    } as unknown as Geolocation)

    const { result } = renderHook(() => useGeolocation())

    await waitFor(() => expect(result.current.status).toBe('granted'))
    expect(result.current).toEqual({
      status: 'granted',
      location: { latitude: 52.2297, longitude: 21.0122, source: 'geolocation' },
    })
  })

  // AC-3 (US-004 AC1): denial is a distinguishable state, with a reason a
  // caller can use to explain what actually went wrong — permission denial
  // and "the device/browser couldn't determine a position" (e.g. no
  // geolocation backend available, common on Linux without geoclue) are
  // different situations that look identical without this.
  it.each([
    [1, 'permission-denied'],
    [2, 'position-unavailable'],
    [3, 'timeout'],
    [999, 'unknown'],
  ] as const)('maps error code %i to reason %s', async (code, reason) => {
    stubGeolocation({
      getCurrentPosition: vi.fn((_success: PositionCallback, error: PositionErrorCallback) => {
        error({ code, message: 'error' } as GeolocationPositionError)
      }),
    } as unknown as Geolocation)

    const { result } = renderHook(() => useGeolocation())

    await waitFor(() => expect(result.current.status).toBe('denied'))
    expect(result.current).toMatchObject({ status: 'denied', reason })
  })

  // AC-3 (US-004 AC1): unsupported browsers are a distinguishable state
  it('is unsupported when the browser has no geolocation API', async () => {
    stubGeolocation(undefined)

    const { result } = renderHook(() => useGeolocation())

    await waitFor(() => expect(result.current.status).toBe('unsupported'))
  })
})
