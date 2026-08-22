import SunCalc from 'suncalc'
import { isValidLatitude, isValidLongitude } from '../types/location'

/**
 * Returns the sunrise Date for the given coordinates and calendar date, or
 * `null` if the sun does not rise that day (polar day/night — US-006).
 */
export function getSunrise(latitude: number, longitude: number, date: Date): Date | null {
  if (!isValidLatitude(latitude)) {
    throw new RangeError(`latitude must be between -90 and 90, got ${latitude}`)
  }
  if (!isValidLongitude(longitude)) {
    throw new RangeError(`longitude must be between -180 and 180, got ${longitude}`)
  }

  const { sunrise } = SunCalc.getTimes(date, latitude, longitude)

  return Number.isNaN(sunrise.getTime()) ? null : sunrise
}
