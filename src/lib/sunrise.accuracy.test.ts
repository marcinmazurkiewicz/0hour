import { describe, expect, it } from 'vitest'
import { getSunrise } from './sunrise'

/**
 * Independent reference implementation of the NOAA "simplified" solar
 * position algorithm (https://gml.noaa.gov/grad/solcalc/solareqns.PDF),
 * written from scratch here — NOT derived from suncalc's source (which
 * uses a different, Jean Meeus / "Astronomy Answers"-style formulation).
 * Cross-checking two independently-implemented, well-published solar
 * algorithms against each other is a reproducible way to validate
 * accuracy without depending on a possibly-unreliable fetched value.
 *
 * Accurate to within about a minute; a few minutes of tolerance is used
 * below to account for the two algorithms' differing approximations.
 */
function dayOfYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1)
  return Math.floor((date.getTime() - start) / 86_400_000) + 1
}

function referenceSunrise(latitude: number, longitude: number, date: Date): Date | null {
  const n = dayOfYear(date)
  const gamma = ((2 * Math.PI) / 365) * (n - 1 + 12 / 24)

  const eqtime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma))

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma)

  const latRad = (latitude * Math.PI) / 180
  const zenith = (90.833 * Math.PI) / 180 // standard sunrise zenith (refraction + solar radius)

  const cosHourAngle =
    Math.cos(zenith) / (Math.cos(latRad) * Math.cos(decl)) - Math.tan(latRad) * Math.tan(decl)

  if (cosHourAngle < -1 || cosHourAngle > 1) {
    return null // no sunrise that day (polar day/night)
  }

  const hourAngleDeg = (Math.acos(cosHourAngle) * 180) / Math.PI
  const sunriseUtcMinutes = 720 - 4 * (longitude + hourAngleDeg) - eqtime

  const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  result.setUTCMinutes(sunriseUtcMinutes)
  return result
}

const TOLERANCE_MS = 4 * 60 * 1000 // 4 minutes
const ONE_DAY_MS = 24 * 60 * 60 * 1000

/**
 * suncalc and the reference formula above use different internal
 * conventions for which UTC calendar day a sunrise instant "belongs to"
 * (most visible at longitudes far from Greenwich, where the local solar
 * day and the UTC calendar day diverge by up to a day). That's a
 * day-labeling convention, not an accuracy difference, so the comparison
 * tries the reference anchored to the day before/of/after suncalc's own
 * result and takes whichever is closest — isolating what this test
 * actually cares about: does the independent formula predict the same
 * moment in absolute time.
 */
function closestReferenceDiffMs(latitude: number, longitude: number, actual: Date): number {
  const diffs = [-1, 0, 1]
    .map((offsetDays) => {
      const anchor = new Date(actual.getTime() + offsetDays * ONE_DAY_MS)
      return referenceSunrise(latitude, longitude, anchor)
    })
    .filter((d): d is Date => d !== null)
    .map((expected) => Math.abs(actual.getTime() - expected.getTime()))

  return Math.min(...diffs)
}

describe('getSunrise accuracy (cross-checked against an independent NOAA-based reference)', () => {
  const cases: Array<{ name: string; lat: number; lon: number; date: string }> = [
    { name: 'Warsaw, spring equinox', lat: 52.2297, lon: 21.0122, date: '2026-03-20' },
    { name: 'Warsaw, summer solstice', lat: 52.2297, lon: 21.0122, date: '2026-06-21' },
    { name: 'Warsaw, winter solstice', lat: 52.2297, lon: 21.0122, date: '2026-12-21' },
    { name: 'Libreville (near equator)', lat: 0.4162, lon: 9.4673, date: '2026-03-20' },
    {
      name: 'Reykjavik (near, not within, the Arctic Circle), winter solstice',
      lat: 64.1466,
      lon: -21.9426,
      date: '2026-12-21',
    },
    {
      name: 'Reykjavik (near, not within, the Arctic Circle), summer solstice',
      lat: 64.1466,
      lon: -21.9426,
      date: '2026-06-21',
    },
    { name: 'Sydney (southern hemisphere)', lat: -33.8688, lon: 151.2093, date: '2026-06-21' },
  ]

  it.each(cases)('matches the independent reference for $name', ({ lat, lon, date }) => {
    const d = new Date(`${date}T00:00:00Z`)
    const actual = getSunrise(lat, lon, d)

    expect(actual).not.toBeNull()
    expect(closestReferenceDiffMs(lat, lon, actual!)).toBeLessThanOrEqual(TOLERANCE_MS)
  })

  // US-006: both the implementation and the independent reference agree
  // there is no sunrise during the confirmed real-world polar night, and
  // agree it has returned once that window ends.
  it('agrees with the reference that there is no sunrise in Longyearbyen during polar night', () => {
    const d = new Date('2026-01-15T00:00:00Z')

    expect(getSunrise(78.2232, 15.6267, d)).toBeNull()
    expect(referenceSunrise(78.2232, 15.6267, d)).toBeNull()
  })

  it('agrees with the reference that sunrise has returned to Longyearbyen after polar night', () => {
    // Comfortably past the transition (both getSunrise and the reference
    // agree sunrise resumes around Feb 16, 2026 at this latitude) so the
    // test isn't sensitive to the two formulas' differing precision right
    // at the threshold day itself.
    const d = new Date('2026-02-20T00:00:00Z')

    const actual = getSunrise(78.2232, 15.6267, d)
    expect(actual).not.toBeNull()
    expect(closestReferenceDiffMs(78.2232, 15.6267, actual!)).toBeLessThanOrEqual(TOLERANCE_MS)
  })
})
