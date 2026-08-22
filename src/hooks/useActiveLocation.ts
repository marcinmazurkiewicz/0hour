import { useState } from 'react'
import { useGeolocation, type GeolocationErrorReason } from './useGeolocation'
import type { Location } from '../types/location'

export type ActiveLocationState =
  | { status: 'pending' }
  | {
      status: 'needs-manual'
      setManualLocation: (location: Location) => void
      /** Set when this state was reached because geolocation failed (vs. the
       *  user explicitly choosing to switch to manual entry) — lets the UI
       *  explain what went wrong instead of leaving it unexplained. */
      geolocationErrorReason?: GeolocationErrorReason
    }
  | { status: 'active'; location: Location; requestManualEntry: () => void }

/**
 * Orchestrates geolocation vs. manual location entry (US-003, US-004):
 * auto-detect on load; on denial/unsupported, fall back to manual entry;
 * once located (either source), the user can still switch to manual entry.
 */
export function useActiveLocation(): ActiveLocationState {
  const geolocation = useGeolocation()
  const [manualLocation, setManualLocationState] = useState<Location | null>(null)
  const [manualRequested, setManualRequested] = useState(false)

  function setManualLocation(location: Location) {
    setManualLocationState(location)
    setManualRequested(false)
  }

  function requestManualEntry() {
    setManualRequested(true)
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

  return {
    status: 'needs-manual',
    setManualLocation,
    geolocationErrorReason: geolocation.status === 'denied' ? geolocation.reason : undefined,
  }
}
