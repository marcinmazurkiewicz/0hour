import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NoSunriseMessage } from './NoSunriseMessage'

describe('NoSunriseMessage', () => {
  // AC-1 (US-006 AC1): a clear message is shown instead of a broken/default clock
  it('shows an explanatory message', () => {
    render(<NoSunriseMessage onChangeLocation={vi.fn()} />)

    expect(screen.getByText(/sun doesn't rise|no sunrise|does not rise/i)).toBeInTheDocument()
  })

  // AC-2 (US-006 AC2): manual location entry remains reachable
  it('lets the user change location from this state', () => {
    const onChangeLocation = vi.fn()
    render(<NoSunriseMessage onChangeLocation={onChangeLocation} />)

    fireEvent.click(screen.getByRole('button', { name: /change location/i }))

    expect(onChangeLocation).toHaveBeenCalledOnce()
  })
})
