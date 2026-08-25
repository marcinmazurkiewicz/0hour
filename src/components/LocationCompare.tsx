import { lazy, Suspense } from 'react'
import { useLocationCompare } from '../hooks/useLocationCompare'
import type { ZeroHourClockState } from '../hooks/useZeroHourClock'
import { compareZeroHourTime } from '../lib/compareZeroHourTime'
import { formatElapsed } from '../lib/zeroHourTime'
import { ClockDisplay } from './ClockDisplay'
import type { Location } from '../types/location'

const LocationMap = lazy(() =>
  import('./LocationMap').then((module) => ({ default: module.LocationMap })),
)

interface LocationCompareSlotProps {
  title: string
  location: Location | null
  clock: ZeroHourClockState
  onLocationSelected: (selection: { latitude: number; longitude: number }) => void
  mapLabel: string
  searchInputId: string
}

function LocationCompareSlot({
  title,
  location,
  clock,
  onLocationSelected,
  mapLabel,
  searchInputId,
}: LocationCompareSlotProps) {
  return (
    <section className="location-compare__slot" aria-label={title}>
      <h2>{title}</h2>
      <Suspense fallback={null}>
        <LocationMap
          onLocationSelected={onLocationSelected}
          label={mapLabel}
          searchInputId={searchInputId}
        />
      </Suspense>
      {location === null && (
        <p className="location-compare__hint">Pick a location above to compare.</p>
      )}
      {clock.status === 'no-sunrise' && (
        <p className="location-compare__hint">The sun doesn&apos;t rise here today.</p>
      )}
      {clock.status === 'active' && (
        <ClockDisplay label={`${title} Zero Hour Time`} time={formatElapsed(clock.elapsedMs)} />
      )}
    </section>
  )
}

/** Side-by-side Zero Hour Time comparison between two map-picked locations (a peer to the single-location Clock tab). */
export function LocationCompare() {
  const { locationA, locationB, setLocationA, setLocationB, clockA, clockB } = useLocationCompare()

  const comparison =
    clockA.status === 'active' && clockB.status === 'active'
      ? compareZeroHourTime(clockA.elapsedMs, clockB.elapsedMs)
      : null

  return (
    <div className="location-compare">
      <p className="location-compare__intro">
        Pick two locations to compare how far each one is into its Zero Hour day right now.
      </p>
      <LocationCompareSlot
        title="Location A"
        location={locationA}
        clock={clockA}
        onLocationSelected={setLocationA}
        mapLabel="Location A map"
        searchInputId="place-search-a"
      />
      <LocationCompareSlot
        title="Location B"
        location={locationB}
        clock={clockB}
        onLocationSelected={setLocationB}
        mapLabel="Location B map"
        searchInputId="place-search-b"
      />
      {comparison && (
        <p className="location-compare__result" role="status">
          {comparison.ahead === 'tied'
            ? 'Location A and Location B are at the same point in their Zero Hour day.'
            : `${comparison.ahead === 'a' ? 'Location A' : 'Location B'} is ${formatElapsed(
                comparison.differenceMs,
              )} further into its Zero Hour day.`}
        </p>
      )}
    </div>
  )
}
