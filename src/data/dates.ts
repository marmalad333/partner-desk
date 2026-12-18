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
