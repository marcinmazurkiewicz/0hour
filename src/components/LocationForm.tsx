import { useState, type FormEvent } from 'react'
import { isValidLatitude, isValidLongitude, type Location } from '../types/location'

export interface LocationFormProps {
  onSubmit: (location: Location) => void
}

/** Manual coordinate entry — the fallback when geolocation is denied or unsupported (US-004). */
export function LocationForm({ onSubmit }: LocationFormProps) {
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsedLatitude = Number(latitude)
    const parsedLongitude = Number(longitude)

    if (!isValidLatitude(parsedLatitude) || !isValidLongitude(parsedLongitude)) {
      setError('Enter a latitude between -90 and 90, and a longitude between -180 and 180.')
      return
    }

    setError(null)
    onSubmit({ latitude: parsedLatitude, longitude: parsedLongitude, source: 'manual' })
  }

  return (
    <form onSubmit={handleSubmit} className="location-form">
      <div className="location-form__field">
        <label htmlFor="latitude">Latitude</label>
        <input
          id="latitude"
          name="latitude"
          type="text"
          inputMode="decimal"
          value={latitude}
          onChange={(event) => setLatitude(event.target.value)}
        />
      </div>
      <div className="location-form__field">
        <label htmlFor="longitude">Longitude</label>
        <input
          id="longitude"
          name="longitude"
          type="text"
          inputMode="decimal"
          value={longitude}
          onChange={(event) => setLongitude(event.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="location-form__error">
          {error}
        </p>
      )}
      <button type="submit">Use this location</button>
    </form>
  )
}
