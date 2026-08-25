import { describe, expect, it } from 'vitest'
import { describeGeolocationError } from './describeGeolocationError'

describe('describeGeolocationError', () => {
  it('explains a permission denial', () => {
    expect(describeGeolocationError('permission-denied')).toMatch(/denied/i)
  })

  it('explains that no position could be determined', () => {
    expect(describeGeolocationError('position-unavailable')).toMatch(
      /couldn't determine|could not determine/i,
    )
  })

  it('explains a timeout', () => {
    expect(describeGeolocationError('timeout')).toMatch(/too long|timed out/i)
  })

  it('has a fallback message for an unknown reason', () => {
    expect(describeGeolocationError('unknown')).toMatch(/went wrong/i)
  })

  it('explains that the page needs a secure connection', () => {
    expect(describeGeolocationError('insecure-context')).toMatch(/https|secure/i)
  })
})
