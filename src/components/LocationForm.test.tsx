import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LocationForm } from './LocationForm'

function fillAndSubmit(latitude: string, longitude: string) {
  fireEvent.change(screen.getByLabelText(/latitude/i), { target: { value: latitude } })
  fireEvent.change(screen.getByLabelText(/longitude/i), { target: { value: longitude } })
  fireEvent.click(screen.getByRole('button', { name: /use this location/i }))
}

describe('LocationForm', () => {
  // AC-2 (US-004 AC2): valid coordinates within range are accepted
  it('submits a manual location when coordinates are valid', () => {
    const onSubmit = vi.fn()
    render(<LocationForm onSubmit={onSubmit} />)

    fillAndSubmit('52.2297', '21.0122')

    expect(onSubmit).toHaveBeenCalledWith({
      latitude: 52.2297,
      longitude: 21.0122,
      source: 'manual',
    })
  })

  // AC-3 (US-004 AC3): out-of-range input shows an error and does not submit
  it('shows a validation error and does not submit when latitude is out of range', () => {
    const onSubmit = vi.fn()
    render(<LocationForm onSubmit={onSubmit} />)

    fillAndSubmit('120', '21.0122')

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('shows a validation error and does not submit when longitude is out of range', () => {
    const onSubmit = vi.fn()
    render(<LocationForm onSubmit={onSubmit} />)

    fillAndSubmit('52.2297', '200')

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('shows a validation error when input is not a number', () => {
    const onSubmit = vi.fn()
    render(<LocationForm onSubmit={onSubmit} />)

    fillAndSubmit('not-a-number', '21.0122')

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
