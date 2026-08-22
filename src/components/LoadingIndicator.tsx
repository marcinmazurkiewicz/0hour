/** Shown while waiting for the browser's geolocation prompt to resolve (US-003 AC2). */
export function LoadingIndicator() {
  return (
    <p role="status" aria-live="polite" className="loading-indicator">
      Locating…
    </p>
  )
}
