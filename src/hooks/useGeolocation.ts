import { useEffect, useState } from 'react'
import type { Location } from '../types/location'

export type GeolocationErrorReason =
  'permission-denied' | 'position-unavailable' | 'timeout' | 'unknown'

export type GeolocationState =
  | { status: 'pending' }
  | { status: 'granted'; location: Location }
  | { status: 'denied'; reason: GeolocationErrorReason }
  | { status: 'unsupported' }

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

/** Requests the browser's geolocation once on mount. See US-003, US-004. */
export function useGeolocation(): GeolocationState {
  const [state, setState] = useState<GeolocationState>(() =>
    navigator.geolocation ? { status: 'pending' } : { status: 'unsupported' },
  )

  useEffect(() => {
    if (!navigator.geolocation) {
      return
    }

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

  return state
}
