import { lazy, Suspense, useRef, useState } from 'react'
import './App.css'
import { useActiveLocation } from './hooks/useActiveLocation'
import { useZeroHourClock } from './hooks/useZeroHourClock'
import { ClockDisplay } from './components/ClockDisplay'
import { LocationForm, type LocationFormHandle } from './components/LocationForm'
import { LocationSourceBadge } from './components/LocationSourceBadge'
import { LoadingIndicator } from './components/LoadingIndicator'
import { NoSunriseMessage } from './components/NoSunriseMessage'
import { AppTabs, type AppTabId } from './components/AppTabs'
import { LocationCompare } from './components/LocationCompare'
import { formatElapsed } from './lib/zeroHourTime'
import { formatTimeOfDay } from './lib/formatTime'
import { describeGeolocationError } from './lib/describeGeolocationError'
import type { Location } from './types/location'

const LocationMap = lazy(() =>
  import('./components/LocationMap').then((module) => ({ default: module.LocationMap })),
)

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
      <p className="sunrise-info">
        Sunrise was at {formatTimeOfDay(clock.sunriseTime)} system time
      </p>
      <p className="sunrise-info">
        Today's Zero Hour day will last {formatElapsed(clock.dayLengthMs)}
      </p>
      <LocationSourceBadge source={location.source} onChangeLocation={onChangeLocation} />
    </>
  )
}

/** Owns the useActiveLocation() call driving the geolocation/manual-entry gate. */
function LocationGate() {
  const activeLocation = useActiveLocation()
  const formRef = useRef<LocationFormHandle>(null)

  if (activeLocation.status === 'pending') {
    return <LoadingIndicator />
  }

  if (activeLocation.status === 'needs-manual') {
    return (
      <>
        {activeLocation.geolocationErrorReason && (
          <div className="geolocation-error" role="alert">
            <p>{describeGeolocationError(activeLocation.geolocationErrorReason)}</p>
          </div>
        )}
        {activeLocation.requestGeolocation && (
          <div className="location-request">
            <p className="location-request__hint">
              Use your device's location, or enter one manually below.
            </p>
            <button type="button" onClick={activeLocation.requestGeolocation}>
              My location
            </button>
          </div>
        )}
        <Suspense fallback={null}>
          <LocationMap
            onLocationSelected={({ latitude, longitude }) =>
              formRef.current?.setCoordinates(latitude, longitude)
            }
          />
        </Suspense>
        <LocationForm ref={formRef} onSubmit={activeLocation.setManualLocation} />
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
  const [activeTab, setActiveTab] = useState<AppTabId>('clock')

  return (
    <div className="app-shell">
      <header>
        <h1>ZeroHourClock</h1>
        <AppTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </header>
      <main>
        {activeTab === 'clock' ? (
          <div role="tabpanel" id="tabpanel-clock" aria-labelledby="tab-clock">
            <LocationGate />
          </div>
        ) : (
          <div role="tabpanel" id="tabpanel-compare" aria-labelledby="tab-compare">
            <LocationCompare />
          </div>
        )}
      </main>
      <footer>
        <p>Zero Hour Time: 00:00 is sunrise. No accounts, no tracking.</p>
      </footer>
    </div>
  )
}

export default App
