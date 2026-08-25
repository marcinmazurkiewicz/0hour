import type { GeolocationErrorReason } from '../hooks/useGeolocation'

/**
 * Human-readable explanation for why geolocation failed. Distinguishing
 * these matters: "permission denied" and "the browser/OS couldn't
 * determine a position" (common on Linux without a geolocation backend
 * like geoclue configured) look identical to a user if left unexplained —
 * both just silently fall back to the manual form.
 */
export function describeGeolocationError(reason: GeolocationErrorReason): string {
  switch (reason) {
    case 'permission-denied':
      return 'Location access was denied.'
    case 'position-unavailable':
      return "Your device or browser couldn't determine your location."
    case 'timeout':
      return 'Getting your location took too long.'
    case 'unknown':
      return 'Something went wrong while getting your location.'
    case 'insecure-context':
      return "This page isn't served over a secure connection (HTTPS), so browsers block location access here — enter it manually below instead."
  }
}
