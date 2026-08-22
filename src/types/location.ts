export type LocationSource = 'geolocation' | 'manual'

export interface Location {
  latitude: number
  longitude: number
  source: LocationSource
}

export function isValidLatitude(latitude: number): boolean {
  return Number.isFinite(latitude) && latitude >= -90 && latitude <= 90
}

export function isValidLongitude(longitude: number): boolean {
  return Number.isFinite(longitude) && longitude >= -180 && longitude <= 180
}
