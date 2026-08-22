export interface NoSunriseMessageProps {
  onChangeLocation: () => void
}

/** Shown instead of the clocks when the sun does not rise today (polar day/night, US-006). */
export function NoSunriseMessage({ onChangeLocation }: NoSunriseMessageProps) {
  return (
    <div className="no-sunrise-message" role="status">
      <p>The sun doesn&apos;t rise here today, so Zero Hour Time can&apos;t be calculated.</p>
      <button type="button" onClick={onChangeLocation}>
        Change location
      </button>
    </div>
  )
}
