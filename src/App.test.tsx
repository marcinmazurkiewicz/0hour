import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { useActiveLocation } from './hooks/useActiveLocation'
import { useZeroHourClock } from './hooks/useZeroHourClock'
import type { ActiveLocationState } from './hooks/useActiveLocation'
import type { ZeroHourClockState } from './hooks/useZeroHourClock'

vi.mock('./hooks/useActiveLocation', () => ({
  useActiveLocation: vi.fn(),
}))
vi.mock('./hooks/useZeroHourClock', () => ({
  useZeroHourClock: vi.fn(),
}))

const mockUseActiveLocation = vi.mocked(useActiveLocation)
const mockUseZeroHourClock = vi.mocked(useZeroHourClock)

const AUTO_LOCATION = { latitude: 52.2297, longitude: 21.0122, source: 'geolocation' as const }

function setActiveLocation(state: ActiveLocationState) {
  mockUseActiveLocation.mockReturnValue(state)
}

function setClock(state: ZeroHourClockState) {
  mockUseZeroHourClock.mockReturnValue(state)
}

describe('App', () => {
  it('renders the app title', () => {
    setActiveLocation({ status: 'pending' })
    render(<App />)

    expect(screen.getByRole('heading', { name: 'ZeroHourClock' })).toBeInTheDocument()
  })

  // Screen state 1: Loading
  it('shows the loading indicator while the location is pending', () => {
    setActiveLocation({ status: 'pending' })
    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent(/locating/i)
  })

  // Screen state 4: Manual entry — this is also the default landing state
  // now that geolocation is never requested automatically (see the "My
  // location" button test below).
  it('shows the location form when manual entry is needed, with no error', () => {
    setActiveLocation({
      status: 'needs-manual',
      setManualLocation: vi.fn(),
      requestGeolocation: vi.fn(),
    })
    render(<App />)

    expect(screen.getByLabelText(/latitude/i)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  // Geolocation is opt-in: nothing is requested on load, only when this
  // button is pressed (fixes it silently reporting "denied" on browsers
  // that never even show the permission prompt for an unrequested attempt,
  // e.g. over plain HTTP to a LAN address).
  it('offers a "My location" button that requests geolocation on click', () => {
    const requestGeolocation = vi.fn()
    setActiveLocation({
      status: 'needs-manual',
      setManualLocation: vi.fn(),
      requestGeolocation,
    })
    render(<App />)

    const button = screen.getByRole('button', { name: /my location/i })
    fireEvent.click(button)

    expect(requestGeolocation).toHaveBeenCalledTimes(1)
  })

  it('hides the "My location" button when geolocation is unsupported', () => {
    setActiveLocation({
      status: 'needs-manual',
      setManualLocation: vi.fn(),
      requestGeolocation: null,
    })
    render(<App />)

    expect(screen.queryByRole('button', { name: /my location/i })).not.toBeInTheDocument()
  })

  // Reproduces the reported bug: geolocation fails (for any reason) and the
  // user lands on the manual form with no explanation.
  it('explains why geolocation failed when it caused the manual form', () => {
    setActiveLocation({
      status: 'needs-manual',
      setManualLocation: vi.fn(),
      requestGeolocation: vi.fn(),
      geolocationErrorReason: 'position-unavailable',
    })
    render(<App />)

    expect(screen.getByRole('alert')).toHaveTextContent(/couldn't determine your location/i)
    expect(screen.getByRole('button', { name: /my location/i })).toBeInTheDocument()
  })

  // Reproduces the reported bug: clicking "My location" over plain HTTP to
  // a non-localhost address (e.g. a LAN IP) fails with a permission-denied
  // error without the browser ever showing a prompt — explain that
  // specifically, and hide the button since retrying can't help.
  it('explains an insecure context and hides the "My location" button, since retrying cannot help', () => {
    setActiveLocation({
      status: 'needs-manual',
      setManualLocation: vi.fn(),
      requestGeolocation: null,
      geolocationErrorReason: 'insecure-context',
    })
    render(<App />)

    expect(screen.getByRole('alert')).toHaveTextContent(/https/i)
    expect(screen.queryByRole('button', { name: /my location/i })).not.toBeInTheDocument()
  })

  // Screen state 2: Located — both clocks and the source badge
  it('shows both clocks and the location source when active with a sunrise', () => {
    setActiveLocation({
      status: 'active',
      location: AUTO_LOCATION,
      requestManualEntry: vi.fn(),
    })
    setClock({
      status: 'active',
      systemTime: new Date(2026, 5, 21, 6, 30, 0),
      elapsedMs: 2 * 60 * 60 * 1000,
      dayLengthMs: 24 * 60 * 60 * 1000,
      sunriseTime: new Date(2026, 5, 21, 4, 30, 0),
    })

    render(<App />)

    expect(screen.getByText('System Time')).toBeInTheDocument()
    expect(screen.getByText('Zero Hour Time')).toBeInTheDocument()
    expect(screen.getByText('02:00:00')).toBeInTheDocument()
    expect(screen.getByText(/sunrise was at 04:30:00/i)).toBeInTheDocument()
    expect(screen.getByText(/zero hour day will last 24:00:00/i)).toBeInTheDocument()
    expect(screen.getByText(/detected automatically/i)).toBeInTheDocument()
  })

  // Screen state 3: No sunrise
  it('shows the no-sunrise message when active but the clock reports no sunrise', () => {
    setActiveLocation({
      status: 'active',
      location: AUTO_LOCATION,
      requestManualEntry: vi.fn(),
    })
    setClock({ status: 'no-sunrise' })

    render(<App />)

    expect(screen.getByText(/doesn't rise|does not rise/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /change location/i })).toBeInTheDocument()
  })

  // Compare tab: reachable via the tab switcher, and the Clock tab's content
  // unmounts while it isn't active.
  it('switches to the Compare tab and away from the Clock tab', () => {
    setActiveLocation({ status: 'pending' })
    setClock({ status: 'loading' })
    render(<App />)

    fireEvent.click(screen.getByRole('tab', { name: 'Compare' }))

    expect(screen.getByRole('heading', { name: 'Location A' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Location B' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Compare' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByText(/locating/i)).not.toBeInTheDocument()
  })
})
