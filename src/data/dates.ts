const DAY_MS = 86_400_000

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

/** Whole calendar days from `from` to `to` (local time). */
export function calendarDaysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS)
}

/**
 * A moment `days` calendar days before today, at `hour`:`minute` local time.
 * Never later than now, so "today" values are never in the future.
 */
export function daysAgo(days: number, hour: number, minute = 0, now = new Date()): Date {
  const d = startOfDay(now)
  d.setDate(d.getDate() - days)
  d.setHours(hour, minute)
  return d.getTime() > now.getTime() ? new Date(now) : d
}

/** YYYY-MM-DD in local time (toISOString would use UTC). */
export function localDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

/** Local date `days` from today (negative for the past), as YYYY-MM-DD. */
export function daysFromToday(days: number, now = new Date()): string {
  const d = startOfDay(now)
  d.setDate(d.getDate() + days)
  return localDate(d)
}
