export interface ClockDisplayProps {
  label: string
  time: string
}

/** One clock face — reused for both System Time and Zero Hour Time (US-001, US-002). */
export function ClockDisplay({ label, time }: ClockDisplayProps) {
  return (
    <div className="clock-display">
      <span className="clock-display__label">{label}</span>
      <span className="clock-display__time">{time}</span>
    </div>
  )
}
