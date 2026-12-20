import { calendarDaysBetween, localDate, startOfDay } from "@/data/dates"

/** A YYYY-MM-DD local date as a Date at local midnight. */
export function parseLocalDate(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number)
  return new Date(y, m - 1, d)
}

/** Monday of the week containing `d`. Weeks run Monday to Sunday. */
export function startOfWeek(d: Date): Date {
  const s = startOfDay(d)
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7))
  return s
}

const monthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })
const dayOnly = new Intl.DateTimeFormat("en-US", { day: "numeric" })
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" })
const weekdayYear = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })

/** "Dec 14 – 20" or "Dec 28 – Jan 3". */
export function formatRange(start: Date, end: Date): string {
  const sameMonth = start.getMonth() === end.getMonth()
  return `${monthDay.format(start)} – ${sameMonth ? dayOnly.format(end) : monthDay.format(end)}`
}

/** "Sat, Jan 2". The year is added only for dates more than about ten months away, where it could be unclear. */
export function formatDay(ymd: string, now: Date): string {
  const d = parseLocalDate(ymd)
  return (Math.abs(calendarDaysBetween(now, d)) > 300 ? weekdayYear : weekday).format(d)
}

export interface WeekGroup<T> {
  key: string
  /** "This week", "Next week", or "Week of Jan 4" */
  label: string
  range: string
  items: T[]
}

/** Groups items by the Monday-to-Sunday week of their date, in date order. */
export function groupByWeek<T>(items: readonly T[], dateOf: (item: T) => string, now: Date): WeekGroup<T>[] {
  const thisWeek = startOfWeek(now)
  const groups = new Map<string, WeekGroup<T>>()
  for (const item of [...items].sort((a, b) => dateOf(a).localeCompare(dateOf(b)))) {
    const start = startOfWeek(parseLocalDate(dateOf(item)))
    const key = localDate(start)
    if (!groups.has(key)) {
      const end = new Date(start)
      end.setDate(end.getDate() + 6)
      const weeksAway = Math.round(calendarDaysBetween(thisWeek, start) / 7)
      const label = weeksAway === 0 ? "This week" : weeksAway === 1 ? "Next week" : `Week of ${monthDay.format(start)}`
      groups.set(key, { key, label, range: formatRange(start, end), items: [] })
    }
    groups.get(key)!.items.push(item)
  }
  return [...groups.values()]
}
