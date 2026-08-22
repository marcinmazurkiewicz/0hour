import { useState } from 'react'
import './App.css'
import { useActiveLocation } from './hooks/useActiveLocation'
import { useZeroHourClock } from './hooks/useZeroHourClock'
import { ClockDisplay } from './components/ClockDisplay'
import { LocationForm } from './components/LocationForm'
import { LocationSourceBadge } from './components/LocationSourceBadge'
import { LoadingIndicator } from './components/LoadingIndicator'
import { NoSunriseMessage } from './components/NoSunriseMessage'
import { formatElapsed } from './lib/zeroHourTime'
import { formatTimeOfDay } from './lib/formatTime'
import { describeGeolocationError } from './lib/describeGeolocationError'
import type { Location } from './types/location'

interface ActiveClockProps {
  location: Location
  onChangeLocation: () => void
}

function ActiveClock({ location, onChangeLocation }: ActiveClockProps) {
  const clock = useZeroHourClock(location)

  if (clock.status === 'loading') {
    return <LoadingIndicator />
  }

  if (clock.status === 'no-sunrise') {
    return <NoSunriseMessage onChangeLocation={onChangeLocation} />
  }

  return (
    <>
      <ClockDisplay label="System Time" time={formatTimeOfDay(clock.systemTime)} />
      <ClockDisplay label="Zero Hour Time" time={formatElapsed(clock.elapsedMs)} />
      <LocationSourceBadge source={location.source} onChangeLocation={onChangeLocation} />
    </>
  )
}

interface LocationGateProps {
  onRetryGeolocation: () => void
}

/**
 * Owns the useActiveLocation() call so it can be remounted (via the `key`
 * App gives it) to make a fresh geolocation attempt on "Try again" —
 * re-running the hook's effect from scratch is simpler and avoids
 * synchronous setState-in-effect lint issues compared to an internal
 * retry counter.
 */
function LocationGate({ onRetryGeolocation }: LocationGateProps) {
  const activeLocation = useActiveLocation()

  if (activeLocation.status === 'pending') {
    return <LoadingIndicator />
  }

  if (activeLocation.status === 'needs-manual') {
    return (
      <>
        {activeLocation.geolocationErrorReason && (
          <div className="geolocation-error" role="alert">
            <p>{describeGeolocationError(activeLocation.geolocationErrorReason)}</p>
            <button type="button" onClick={onRetryGeolocation}>
              Try again
            </button>
          </div>
        )}
        <LocationForm onSubmit={activeLocation.setManualLocation} />
      </>
    )
  }

  return (
    <ActiveClock
      location={activeLocation.location}
      onChangeLocation={activeLocation.requestManualEntry}
    />
  )
}

function App() {
  const [locationAttempt, setLocationAttempt] = useState(0)

  return (
    <div className="app-shell">
      <header>
        <h1>ZeroHourClock</h1>
      </header>
      <main>
        <LocationGate
          key={locationAttempt}
          onRetryGeolocation={() => setLocationAttempt((n) => n + 1)}
        />
      </main>
      <footer>
        <p>Zero Hour Time: 00:00 is sunrise. No accounts, no tracking.</p>
      </footer>
    </div>
  )
}

export default App
