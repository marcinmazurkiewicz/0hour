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

  // Screen state 4: Manual entry
  it('shows the location form when manual entry is needed', () => {
    setActiveLocation({ status: 'needs-manual', setManualLocation: vi.fn() })
    render(<App />)

    expect(screen.getByLabelText(/latitude/i)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  // Reproduces the reported bug: geolocation fails (for any reason) and the
  // user lands on the manual form with no explanation and no way to retry
  // without a full page reload.
  it('explains why geolocation failed and offers a retry when it caused the manual form', () => {
    setActiveLocation({
      status: 'needs-manual',
      setManualLocation: vi.fn(),
      geolocationErrorReason: 'position-unavailable',
    })
    render(<App />)

    expect(screen.getByRole('alert')).toHaveTextContent(/couldn't determine your location/i)
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })

  it('retrying geolocation causes a fresh useActiveLocation call', () => {
    setActiveLocation({
      status: 'needs-manual',
      setManualLocation: vi.fn(),
      geolocationErrorReason: 'permission-denied',
    })
    render(<App />)

    const callsBefore = mockUseActiveLocation.mock.calls.length
    fireEvent.click(screen.getByRole('button', { name: /try again/i }))

    expect(mockUseActiveLocation.mock.calls.length).toBeGreaterThan(callsBefore)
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
    })

    render(<App />)

    expect(screen.getByText('System Time')).toBeInTheDocument()
    expect(screen.getByText('Zero Hour Time')).toBeInTheDocument()
    expect(screen.getByText('02:00:00')).toBeInTheDocument()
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
})
