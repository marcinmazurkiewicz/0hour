import { useCallback, useState } from 'react'
import { useZeroHourClock, type ZeroHourClockState } from './useZeroHourClock'
import type { Location } from '../types/location'

export interface LocationCompareSelection {
  latitude: number
  longitude: number
}

export interface UseLocationCompareResult {
  locationA: Location | null
  locationB: Location | null
  setLocationA: (selection: LocationCompareSelection) => void
  setLocationB: (selection: LocationCompareSelection) => void
  clockA: ZeroHourClockState
  clockB: ZeroHourClockState
}

function toLocation(selection: LocationCompareSelection): Location {
  return { ...selection, source: 'manual' }
}

/**
 * Two independently-picked locations (A/B), each with its own live
 * useZeroHourClock, for the Compare tab. Locations picked here never come
 * from geolocation, so they're always tagged 'manual' regardless of how
 * they were picked on the map (tap or search).
 */
export function useLocationCompare(): UseLocationCompareResult {
  const [locationA, setLocationAState] = useState<Location | null>(null)
  const [locationB, setLocationBState] = useState<Location | null>(null)

  const setLocationA = useCallback((selection: LocationCompareSelection) => {
    setLocationAState(toLocation(selection))
  }, [])

  const setLocationB = useCallback((selection: LocationCompareSelection) => {
    setLocationBState(toLocation(selection))
  }, [])

  const clockA = useZeroHourClock(locationA)
  const clockB = useZeroHourClock(locationB)

  return { locationA, locationB, setLocationA, setLocationB, clockA, clockB }
}
