import type { LocationSource } from '../types/location'

export interface LocationSourceBadgeProps {
  source: LocationSource
  onChangeLocation: () => void
}

/** Shows whether the active location came from geolocation or manual entry (US-004). */
export function LocationSourceBadge({ source, onChangeLocation }: LocationSourceBadgeProps) {
  return (
    <div className="location-source-badge">
      <span>{source === 'geolocation' ? 'Detected automatically' : 'Entered manually'}</span>
      <button type="button" onClick={onChangeLocation}>
        Use a different location
      </button>
    </div>
  )
}
