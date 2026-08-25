import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LocationSearch } from './LocationSearch'
import { usePlaceSearch, type UsePlaceSearchResult } from '../hooks/usePlaceSearch'

vi.mock('../hooks/usePlaceSearch', () => ({
  usePlaceSearch: vi.fn(),
}))

const mockUsePlaceSearch = vi.mocked(usePlaceSearch)

function mockState(overrides: Partial<UsePlaceSearchResult>): UsePlaceSearchResult {
  return {
    query: '',
    setQuery: vi.fn(),
    status: 'idle',
    results: [],
    ...overrides,
  }
}

describe('LocationSearch', () => {
  it('renders a labeled search input', () => {
    mockUsePlaceSearch.mockReturnValue(mockState({}))
    render(<LocationSearch onResultSelected={vi.fn()} />)

    expect(screen.getByLabelText(/search for a place/i)).toBeInTheDocument()
  })

  it('shows a searching indicator while loading', () => {
    mockUsePlaceSearch.mockReturnValue(mockState({ status: 'loading' }))
    render(<LocationSearch onResultSelected={vi.fn()} />)

    expect(screen.getByText(/searching/i)).toBeInTheDocument()
  })

  it('shows a no-results message, not an alert, when a search finds nothing', () => {
    mockUsePlaceSearch.mockReturnValue(
      mockState({ status: 'success', results: [], query: 'nowhere' }),
    )
    render(<LocationSearch onResultSelected={vi.fn()} />)

    expect(screen.getByText(/no places found/i)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an alert when the search fails', () => {
    mockUsePlaceSearch.mockReturnValue(mockState({ status: 'error' }))
    render(<LocationSearch onResultSelected={vi.fn()} />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('renders each result and reports the selected one', () => {
    const onResultSelected = vi.fn()
    mockUsePlaceSearch.mockReturnValue(
      mockState({
        status: 'success',
        results: [
          { id: 1, displayName: 'Warsaw, Poland', latitude: 52.2333742, longitude: 21.0711489 },
          { id: 2, displayName: 'Warsaw, Indiana, USA', latitude: 41.238, longitude: -85.855 },
        ],
      }),
    )
    render(<LocationSearch onResultSelected={onResultSelected} />)

    fireEvent.click(screen.getByRole('button', { name: 'Warsaw, Indiana, USA' }))

    expect(onResultSelected).toHaveBeenCalledWith({ latitude: 41.238, longitude: -85.855 })
  })
})
