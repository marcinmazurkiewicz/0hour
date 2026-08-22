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

  // AC-3 (US-004 AC1): denial is a distinguishable state
  it('transitions to denied when the browser prompt is rejected', async () => {
    stubGeolocation({
      getCurrentPosition: vi.fn((_success: PositionCallback, error: PositionErrorCallback) => {
        error({ code: 1, message: 'User denied Geolocation' } as GeolocationPositionError)
      }),
    } as unknown as Geolocation)

    const { result } = renderHook(() => useGeolocation())

    await waitFor(() => expect(result.current.status).toBe('denied'))
  })

  // AC-3 (US-004 AC1): unsupported browsers are a distinguishable state
  it('is unsupported when the browser has no geolocation API', async () => {
    stubGeolocation(undefined)

    const { result } = renderHook(() => useGeolocation())

    await waitFor(() => expect(result.current.status).toBe('unsupported'))
  })
})
