import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ClockDisplay } from './ClockDisplay'

describe('ClockDisplay', () => {
  it('renders the label and formatted time', () => {
    render(<ClockDisplay label="System Time" time="12:34:56" />)

    expect(screen.getByText('System Time')).toBeInTheDocument()
    expect(screen.getByText('12:34:56')).toBeInTheDocument()
  })
})
