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

function App() {
  const activeLocation = useActiveLocation()

  return (
    <div className="app-shell">
      <header>
        <h1>ZeroHourClock</h1>
      </header>
      <main>
        {activeLocation.status === 'pending' && <LoadingIndicator />}
        {activeLocation.status === 'needs-manual' && (
          <LocationForm onSubmit={activeLocation.setManualLocation} />
        )}
        {activeLocation.status === 'active' && (
          <ActiveClock
            location={activeLocation.location}
            onChangeLocation={activeLocation.requestManualEntry}
          />
        )}
      </main>
      <footer>
        <p>Zero Hour Time: 00:00 is sunrise. No accounts, no tracking.</p>
      </footer>
    </div>
  )
}

export default App
