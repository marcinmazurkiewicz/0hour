import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

// Mirrors the token values in src/index.css — kept in sync manually since
// this is a small, hand-authored token set (see design/ui/tokens.md).
const tokens = {
  background: '#0f172a',
  surface: '#1e293b',
  textPrimary: '#f8fafc',
  textSecondary: '#94a3b8',
  error: '#ef4444',
  secondary: '#818cf8',
  primaryDark: '#c2410c',
}

const WCAG_AA_NORMAL_TEXT = 4.5

describe('contrastRatio', () => {
  it('computes known reference ratios correctly', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 0)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
  })
})

describe('design token contrast (WCAG AA, 4.5:1 for normal text)', () => {
  it.each([
    ['primary text on background', tokens.textPrimary, tokens.background],
    ['secondary text on background', tokens.textSecondary, tokens.background],
    ['secondary text on surface (clock cards)', tokens.textSecondary, tokens.surface],
    ['error text on background', tokens.error, tokens.background],
    ['secondary/link text on background', tokens.secondary, tokens.background],
    // Filled buttons use --color-primary-dark (not --color-primary) as the
    // background specifically so this pair clears AA — see App.css.
    ['button text on primary-dark button background', tokens.textPrimary, tokens.primaryDark],
  ])('%s meets WCAG AA', (_name, foreground, background) => {
    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT)
  })
})
