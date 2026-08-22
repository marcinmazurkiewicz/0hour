import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LocationSourceBadge } from './LocationSourceBadge'

describe('LocationSourceBadge', () => {
  it('indicates the location was detected automatically', () => {
    render(<LocationSourceBadge source="geolocation" onChangeLocation={vi.fn()} />)

    expect(screen.getByText(/detected automatically/i)).toBeInTheDocument()
  })

  it('indicates the location was entered manually', () => {
    render(<LocationSourceBadge source="manual" onChangeLocation={vi.fn()} />)

    expect(screen.getByText(/entered manually/i)).toBeInTheDocument()
  })

  it('lets the user change location', () => {
    const onChangeLocation = vi.fn()
    render(<LocationSourceBadge source="geolocation" onChangeLocation={onChangeLocation} />)

    fireEvent.click(screen.getByRole('button', { name: /change location|different location/i }))

    expect(onChangeLocation).toHaveBeenCalledOnce()
  })
})
