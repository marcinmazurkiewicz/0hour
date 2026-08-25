import { useCallback, useState } from 'react'
import type { Location } from '../types/location'

export type GeolocationErrorReason =
  'permission-denied' | 'position-unavailable' | 'timeout' | 'unknown' | 'insecure-context'

export type GeolocationState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'granted'; location: Location }
  | { status: 'denied'; reason: GeolocationErrorReason }
  | { status: 'unsupported' }

export interface UseGeolocationResult {
  state: GeolocationState
  /** Prompts the browser for location permission and requests the current position. No-op if unsupported or in an insecure context. */
  request: () => void
}

function toReason(code: number): GeolocationErrorReason {
  switch (code) {
    case 1:
      return 'permission-denied'
    case 2:
      return 'position-unavailable'
    case 3:
      return 'timeout'
    default:
      return 'unknown'
  }
}

/**
 * Wraps the browser's geolocation API as a state machine the caller drives
 * explicitly via `request()` — it never asks for permission on its own.
 * Many mobile browsers silently deny (or never even show) the permission
 * prompt for a request fired automatically on page load, especially over
 * plain HTTP to a LAN address rather than HTTPS; requiring an explicit user
 * gesture (e.g. a "My location" button) is also generally what's needed for
 * the browser to show the prompt at all (US-003, US-004).
 *
 * Geolocation additionally requires a secure context (HTTPS, or localhost)
 * — on plain HTTP to any other origin (e.g. a LAN IP) the browser rejects
 * every request with a permission-denied error *without ever showing the
 * prompt*, which otherwise looks identical to an actual user denial. That's
 * detected up front here (`insecure-context`) so the UI can explain it
 * correctly instead of implying the user did something. `window.isSecureContext`
 * is compared strictly against `false` because it's `undefined` in
 * environments that don't implement it at all (e.g. this project's jsdom
 * test environment), which must not be treated as insecure.
 */
export function useGeolocation(): UseGeolocationResult {
  const [state, setState] = useState<GeolocationState>(() => {
    if (!navigator.geolocation) {
      return { status: 'unsupported' }
    }
    if (window.isSecureContext === false) {
      return { status: 'denied', reason: 'insecure-context' }
    }
    return { status: 'idle' }
  })

  const request = useCallback(() => {
    if (!navigator.geolocation || window.isSecureContext === false) {
      return
    }

    setState({ status: 'pending' })
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          status: 'granted',
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            source: 'geolocation',
          },
        })
      },
      (error) => {
        setState({ status: 'denied', reason: toReason(error.code) })
      },
    )
  }, [])

  return { state, request }
}
