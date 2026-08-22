import { useEffect, useState } from 'react'
import type { Location } from '../types/location'

export type GeolocationState =
  | { status: 'pending' }
  | { status: 'granted'; location: Location }
  | { status: 'denied' }
  | { status: 'unsupported' }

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
      () => {
        setState({ status: 'denied' })
      },
    )
  }, [])

  return state
}
