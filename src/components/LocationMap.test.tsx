import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LocationMap } from './LocationMap'
import { useLocationMap } from '../hooks/useLocationMap'

vi.mock('../hooks/useLocationMap', () => ({
  useLocationMap: vi.fn(),
}))

const mockUseLocationMap = vi.mocked(useLocationMap)

describe('LocationMap', () => {
  it('renders a labeled map container and search box, wiring the selection callback into the hook', () => {
    const onLocationSelected = vi.fn()
    mockUseLocationMap.mockReturnValue({ flyTo: vi.fn() })
    render(<LocationMap onLocationSelected={onLocationSelected} />)

    expect(screen.getByRole('application', { name: /location map/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/search for a place/i)).toBeInTheDocument()
    expect(mockUseLocationMap).toHaveBeenCalledWith(expect.anything(), onLocationSelected)
  })
})
