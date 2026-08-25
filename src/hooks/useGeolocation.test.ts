import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useGeolocation } from './useGeolocation'

function stubGeolocation(geolocation: Geolocation | undefined) {
  Object.defineProperty(navigator, 'geolocation', {
    value: geolocation,
    configurable: true,
  })
}

function stubSecureContext(isSecureContext: boolean | undefined) {
  Object.defineProperty(window, 'isSecureContext', {
    value: isSecureContext,
    configurable: true,
  })
}

afterEach(() => {
  stubGeolocation(undefined)
  stubSecureContext(undefined)
})

describe('useGeolocation', () => {
  // Never prompts on its own — the caller decides when via request()
  // (US-003, US-004: no request should fire before the user asks for one).
  it('starts idle and does not call getCurrentPosition until request() is called', () => {
    const getCurrentPosition = vi.fn()
    stubGeolocation({ getCurrentPosition } as unknown as Geolocation)

    const { result } = renderHook(() => useGeolocation())

    expect(result.current.state.status).toBe('idle')
    expect(getCurrentPosition).not.toHaveBeenCalled()
  })

  it('is pending while awaiting the browser response after request()', () => {
    stubGeolocation({
      getCurrentPosition: vi.fn(),
    } as unknown as Geolocation)

    const { result } = renderHook(() => useGeolocation())
    act(() => {
      result.current.request()
    })

    expect(result.current.state.status).toBe('pending')
  })

  it('transitions to granted with the location on success', async () => {
    stubGeolocation({
      getCurrentPosition: vi.fn((success: PositionCallback) => {
        success({
          coords: { latitude: 52.2297, longitude: 21.0122 },
        } as GeolocationPosition)
      }),
    } as unknown as Geolocation)

    const { result } = renderHook(() => useGeolocation())
    act(() => {
      result.current.request()
    })

    await waitFor(() => expect(result.current.state.status).toBe('granted'))
    expect(result.current.state).toEqual({
      status: 'granted',
      location: { latitude: 52.2297, longitude: 21.0122, source: 'geolocation' },
    })
  })

  // Denial is a distinguishable state, with a reason a caller can use to
  // explain what actually went wrong — permission denial and "the
  // device/browser couldn't determine a position" (e.g. no geolocation
  // backend available, common on Linux without geoclue) are different
  // situations that look identical without this.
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
    act(() => {
      result.current.request()
    })

    await waitFor(() => expect(result.current.state.status).toBe('denied'))
    expect(result.current.state).toMatchObject({ status: 'denied', reason })
  })

  // Unsupported browsers are a distinguishable state, known immediately
  // (no request() needed to discover it)
  it('is unsupported when the browser has no geolocation API, without needing a request', () => {
    stubGeolocation(undefined)

    const { result } = renderHook(() => useGeolocation())

    expect(result.current.state.status).toBe('unsupported')
  })

  it('does nothing when request() is called without geolocation support', () => {
    stubGeolocation(undefined)

    const { result } = renderHook(() => useGeolocation())
    act(() => {
      result.current.request()
    })

    expect(result.current.state.status).toBe('unsupported')
  })

  // Geolocation requires a secure context (HTTPS, or localhost) — over
  // plain HTTP to a LAN address the browser rejects every request with a
  // permission-denied error *without ever showing the prompt*, which would
  // otherwise be indistinguishable from an actual user denial. This is
  // known immediately, like 'unsupported', and getCurrentPosition is never
  // even called.
  it('is denied with reason insecure-context when the page is not a secure context, without needing a request', () => {
    const getCurrentPosition = vi.fn()
    stubGeolocation({ getCurrentPosition } as unknown as Geolocation)
    stubSecureContext(false)

    const { result } = renderHook(() => useGeolocation())

    expect(result.current.state).toEqual({ status: 'denied', reason: 'insecure-context' })
    expect(getCurrentPosition).not.toHaveBeenCalled()
  })

  it('does nothing when request() is called in an insecure context', () => {
    const getCurrentPosition = vi.fn()
    stubGeolocation({ getCurrentPosition } as unknown as Geolocation)
    stubSecureContext(false)

    const { result } = renderHook(() => useGeolocation())
    act(() => {
      result.current.request()
    })

    expect(result.current.state).toEqual({ status: 'denied', reason: 'insecure-context' })
    expect(getCurrentPosition).not.toHaveBeenCalled()
  })

  // window.isSecureContext is undefined in environments that don't
  // implement it at all (e.g. this project's jsdom test environment) —
  // that must not be treated as insecure, or every other test above would
  // start in the wrong state.
  it('treats an undefined isSecureContext (unimplemented, not false) as secure', () => {
    stubGeolocation({ getCurrentPosition: vi.fn() } as unknown as Geolocation)
    stubSecureContext(undefined)

    const { result } = renderHook(() => useGeolocation())

    expect(result.current.state.status).toBe('idle')
  })
})
