import { useState } from 'react'
import { useGeolocation, type GeolocationErrorReason } from './useGeolocation'
import type { Location } from '../types/location'

export type ActiveLocationState =
  | { status: 'pending' }
  | {
      status: 'needs-manual'
      setManualLocation: (location: Location) => void
      /** null when geolocation is unsupported or unavailable (insecure context) — the caller should hide the "My location" action. */
      requestGeolocation: (() => void) | null
      /** Set when this state was reached because a geolocation attempt
       *  failed (vs. it never having been tried, or the user explicitly
       *  choosing manual entry) — lets the UI explain what went wrong. */
      geolocationErrorReason?: GeolocationErrorReason
    }
  | { status: 'active'; location: Location; requestManualEntry: () => void }

/**
 * Orchestrates geolocation vs. manual location entry (US-003, US-004).
 * Starts in 'needs-manual' with no geolocation attempt made — geolocation
 * is only ever requested in response to the caller invoking
 * `requestGeolocation()` (e.g. a "My location" button), never automatically
 * on load. Once located (either source), the user can still switch to
 * manual entry, or back to geolocation from there.
 */
export function useActiveLocation(): ActiveLocationState {
  const { state: geolocation, request: requestGeolocationPosition } = useGeolocation()
  const [manualLocation, setManualLocationState] = useState<Location | null>(null)
  const [manualRequested, setManualRequested] = useState(false)

  function setManualLocation(location: Location) {
    setManualLocationState(location)
    setManualRequested(false)
  }

  function requestManualEntry() {
    setManualRequested(true)
  }

  function requestGeolocation() {
    // Clears any previously submitted manual location so a granted result
    // takes over immediately instead of being shadowed by the old one.
    setManualLocationState(null)
    setManualRequested(false)
    requestGeolocationPosition()
  }

  if (manualLocation && !manualRequested) {
    return { status: 'active', location: manualLocation, requestManualEntry }
  }

  if (geolocation.status === 'pending') {
    return { status: 'pending' }
  }

  if (geolocation.status === 'granted' && !manualRequested) {
    return { status: 'active', location: geolocation.location, requestManualEntry }
  }

  // Unsupported or an insecure context are both structural — retrying
  // wouldn't help, so hide the action rather than offering a button that
  // can only ever fail again.
  const canRetryGeolocation =
    geolocation.status !== 'unsupported' &&
    !(geolocation.status === 'denied' && geolocation.reason === 'insecure-context')

  return {
    status: 'needs-manual',
    setManualLocation,
    requestGeolocation: canRetryGeolocation ? requestGeolocation : null,
    geolocationErrorReason: geolocation.status === 'denied' ? geolocation.reason : undefined,
  }
}
