import { useRef } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useLocationMap, type LocationMapSelection } from '../hooks/useLocationMap'
import { LocationSearch } from './LocationSearch'

export interface LocationMapProps {
  onLocationSelected: (selection: LocationMapSelection) => void
  /** Overrides the map's aria-label — needed when more than one LocationMap is on the page at once (e.g. the Compare tab). */
  label?: string
  /** Overrides the search input's id — see LocationSearch's `id` prop. */
  searchInputId?: string
}

/** Tap-to-pick or search-to-pick location on an OpenFreeMap map — a faster way to fill LocationForm's fields, not a replacement for them. */
export function LocationMap({
  onLocationSelected,
  label = 'Location map',
  searchInputId,
}: LocationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { flyTo } = useLocationMap(containerRef, onLocationSelected)

  return (
    <div className="location-map">
      <LocationSearch
        id={searchInputId}
        onResultSelected={({ latitude, longitude }) => flyTo(latitude, longitude)}
      />
      <p className="location-map__hint">Or tap the map to set your location</p>
      <div
        ref={containerRef}
        className="location-map__canvas"
        role="application"
        aria-label={label}
      />
    </div>
  )
}
