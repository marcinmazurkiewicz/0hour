import { describe, expect, it } from 'vitest'
import { getSunrise } from './sunrise'

// Reference locations used across sunrise tests.
const WARSAW = { latitude: 52.2297, longitude: 21.0122 } // mid-latitude
const EQUATOR = { latitude: 0.4162, longitude: 9.4673 } // Libreville, Gabon — near equator
const NEAR_POLAR_NOT_WITHIN = { latitude: 64.1466, longitude: -21.9426 } // Reykjavik — south of the Arctic Circle (66.5°)
// Longyearbyen, Svalbard: confirmed true polar night runs 2025-11-14 to 2026-01-29
// (independently corroborated: unofficialnetworks.com, nordnorge.com — Aug 2026).
const LONGYEARBYEN = { latitude: 78.2232, longitude: 15.6267 }

describe('getSunrise', () => {
  // AC-1 (US-005 AC1): sunrise for a typical mid-latitude location is a plausible Date
  it('returns a plausible sunrise Date for a mid-latitude location', () => {
    const date = new Date('2026-06-21T00:00:00Z')
    const sunrise = getSunrise(WARSAW.latitude, WARSAW.longitude, date)

    expect(sunrise).toBeInstanceOf(Date)
    // Warsaw is UTC+2 in June; sunrise must fall on the same UTC calendar day, well before noon UTC.
    expect(sunrise!.getUTCFullYear()).toBe(2026)
    expect(sunrise!.getUTCMonth()).toBe(5) // June (0-indexed)
    expect(sunrise!.getUTCDate()).toBe(21)
    expect(sunrise!.getUTCHours()).toBeLessThan(12)
  })

  // AC-2 (US-006 AC1): no sunrise during confirmed real-world polar night
  it('returns null when there is no sunrise (polar night)', () => {
    const date = new Date('2026-01-15T00:00:00Z')
    const sunrise = getSunrise(LONGYEARBYEN.latitude, LONGYEARBYEN.longitude, date)

    expect(sunrise).toBeNull()
  })

  // AC-3: input validated against Location value object ranges
  it('throws a RangeError for an out-of-range latitude', () => {
    expect(() => getSunrise(120, 0, new Date('2026-06-21T00:00:00Z'))).toThrow(RangeError)
  })

  it('throws a RangeError for an out-of-range longitude', () => {
    expect(() => getSunrise(0, 200, new Date('2026-06-21T00:00:00Z'))).toThrow(RangeError)
  })

  // AC-4 (US-005 AC2): equator and near-(but-not-within)-polar-circle locations both resolve
  it('returns a sunrise Date at the equator', () => {
    const date = new Date('2026-03-20T00:00:00Z')
    const sunrise = getSunrise(EQUATOR.latitude, EQUATOR.longitude, date)

    expect(sunrise).toBeInstanceOf(Date)
  })

  it('returns a sunrise Date near, but not within, the Arctic Circle', () => {
    const date = new Date('2026-12-21T00:00:00Z') // winter solstice — the hardest day for this latitude
    const sunrise = getSunrise(
      NEAR_POLAR_NOT_WITHIN.latitude,
      NEAR_POLAR_NOT_WITHIN.longitude,
      date,
    )

    expect(sunrise).toBeInstanceOf(Date)
  })
})
