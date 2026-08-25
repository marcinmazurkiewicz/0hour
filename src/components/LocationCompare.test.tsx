import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LocationCompare } from './LocationCompare'
import { useLocationCompare } from '../hooks/useLocationCompare'
import type { UseLocationCompareResult } from '../hooks/useLocationCompare'

vi.mock('../hooks/useLocationCompare', () => ({
  useLocationCompare: vi.fn(),
}))

vi.mock('./LocationMap', () => ({
  LocationMap: ({ label }: { label: string }) => <div>{label}</div>,
}))

const mockUseLocationCompare = vi.mocked(useLocationCompare)

const LOCATION_A = { latitude: 52.2297, longitude: 21.0122, source: 'manual' as const }
const LOCATION_B = { latitude: 41.238, longitude: -85.855, source: 'manual' as const }
const NOW = new Date('2026-06-21T08:00:00.000Z')

function mockState(overrides: Partial<UseLocationCompareResult>): UseLocationCompareResult {
  return {
    locationA: null,
    locationB: null,
    setLocationA: vi.fn(),
    setLocationB: vi.fn(),
    clockA: { status: 'loading' },
    clockB: { status: 'loading' },
    ...overrides,
  }
}

describe('LocationCompare', () => {
  it('renders both location pickers with a hint before either is picked', async () => {
    mockUseLocationCompare.mockReturnValue(mockState({}))
    render(<LocationCompare />)

    expect(await screen.findByText('Location A map')).toBeInTheDocument()
    expect(await screen.findByText('Location B map')).toBeInTheDocument()
    expect(screen.getAllByText(/pick a location above/i)).toHaveLength(2)
  })

  it('shows a no-sunrise hint for a slot whose location has no sunrise today', async () => {
    mockUseLocationCompare.mockReturnValue(
      mockState({ locationA: LOCATION_A, clockA: { status: 'no-sunrise' } }),
    )
    render(<LocationCompare />)
    await screen.findByText('Location A map')

    expect(screen.getByText(/doesn't rise here today/i)).toBeInTheDocument()
  })

  it("shows each active location's Zero Hour Time", async () => {
    mockUseLocationCompare.mockReturnValue(
      mockState({
        locationA: LOCATION_A,
        locationB: LOCATION_B,
        clockA: {
          status: 'active',
          systemTime: NOW,
          elapsedMs: 2 * 60 * 60 * 1000,
          dayLengthMs: 24 * 60 * 60 * 1000,
          sunriseTime: NOW,
        },
        clockB: {
          status: 'active',
          systemTime: NOW,
          elapsedMs: 5 * 60 * 60 * 1000,
          dayLengthMs: 24 * 60 * 60 * 1000,
          sunriseTime: NOW,
        },
      }),
    )
    render(<LocationCompare />)
    await screen.findByText('Location A map')

    expect(screen.getByText('02:00:00')).toBeInTheDocument()
    expect(screen.getByText('05:00:00')).toBeInTheDocument()
  })

  it('summarizes which location is further into its Zero Hour day when both are active', async () => {
    mockUseLocationCompare.mockReturnValue(
      mockState({
        locationA: LOCATION_A,
        locationB: LOCATION_B,
        clockA: {
          status: 'active',
          systemTime: NOW,
          elapsedMs: 2 * 60 * 60 * 1000,
          dayLengthMs: 24 * 60 * 60 * 1000,
          sunriseTime: NOW,
        },
        clockB: {
          status: 'active',
          systemTime: NOW,
          elapsedMs: 5 * 60 * 60 * 1000,
          dayLengthMs: 24 * 60 * 60 * 1000,
          sunriseTime: NOW,
        },
      }),
    )
    render(<LocationCompare />)
    await screen.findByText('Location A map')

    expect(screen.getByRole('status')).toHaveTextContent(/location b is 03:00:00 further/i)
  })

  it('shows no summary until both locations are active', async () => {
    mockUseLocationCompare.mockReturnValue(mockState({}))
    render(<LocationCompare />)
    await screen.findByText('Location A map')

    expect(screen.queryByText(/further into its zero hour day/i)).not.toBeInTheDocument()
  })
})
