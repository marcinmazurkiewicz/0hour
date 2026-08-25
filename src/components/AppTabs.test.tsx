import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AppTabs } from './AppTabs'

describe('AppTabs', () => {
  it('renders a tablist with Clock and Compare tabs', () => {
    render(<AppTabs activeTab="clock" onTabChange={vi.fn()} />)

    expect(screen.getByRole('tablist')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Clock' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Compare' })).toBeInTheDocument()
  })

  it('marks the active tab as selected and the other as not', () => {
    render(<AppTabs activeTab="compare" onTabChange={vi.fn()} />)

    expect(screen.getByRole('tab', { name: 'Clock' })).toHaveAttribute('aria-selected', 'false')
    expect(screen.getByRole('tab', { name: 'Compare' })).toHaveAttribute('aria-selected', 'true')
  })

  it('reports the tapped tab', () => {
    const onTabChange = vi.fn()
    render(<AppTabs activeTab="clock" onTabChange={onTabChange} />)

    fireEvent.click(screen.getByRole('tab', { name: 'Compare' }))

    expect(onTabChange).toHaveBeenCalledWith('compare')
  })
})
