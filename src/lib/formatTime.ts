/** Formats a Date as zero-padded local HH:MM:SS (the device's local time-of-day). */
export function formatTimeOfDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')

  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}
