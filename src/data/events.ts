import { daysFromToday } from "./dates.ts"
import { partners } from "./partners.ts"
import type { EventStatus, EventType, PartnerEvent } from "./types.ts"

// Fictional pop-up clinics and partner forums, recent and upcoming. Every host has event space.
// Some follow from open Event support requests (Summit Street, Snowbelt). No host is overdue.

interface Seed {
  title: string
  host: string
  type: EventType
  status: EventStatus
  /** Days from today; negative is in the past. */
  inDays: number
  expectedAttendance: number
}

const SEEDS: Seed[] = [
  // Recent. Each host's last contact is on or after the event, so past events never
  // contradict who is overdue.
  { title: "Holiday season pop-up clinic", host: "Lotus Path Vietnamese Mutual Aid", type: "Pop-up clinic", status: "Completed", inDays: -3, expectedAttendance: 75 },
  { title: "Region 6 partner forum", host: "Ridgeline Small Business Chamber", type: "Partner forum", status: "Completed", inDays: -4, expectedAttendance: 22 },
  { title: "Upper Peninsula claim clinic", host: "Iron Range Work Partners", type: "Pop-up clinic", status: "Canceled", inDays: -8, expectedAttendance: 40 },
  { title: "Evening claim help night", host: "Northgate Neighbors Center", type: "Pop-up clinic", status: "Completed", inDays: -13, expectedAttendance: 30 },
  { title: "Region 2 partner forum", host: "Quarry Pond Area Chamber of Commerce", type: "Partner forum", status: "Completed", inDays: -14, expectedAttendance: 18 },
  // Upcoming
  { title: "Winter layoff claim clinic", host: "Old Mill District Career Hub", type: "Pop-up clinic", status: "Scheduled", inDays: 6, expectedAttendance: 90 },
  { title: "Region 10 partner forum", host: "Hawthorne Branch Library", type: "Partner forum", status: "Scheduled", inDays: 9, expectedAttendance: 40 },
  { title: "Saturday claim clinic", host: "Summit Street Rec Center", type: "Pop-up clinic", status: "Planning", inDays: 13, expectedAttendance: 60 },
  { title: "Region 4 partner forum", host: "Kingfisher Community Room", type: "Partner forum", status: "Scheduled", inDays: 16, expectedAttendance: 28 },
  { title: "New year filing help day", host: "Union Station Arts & Event Space", type: "Pop-up clinic", status: "Scheduled", inDays: 19, expectedAttendance: 120 },
  { title: "Scam awareness night", host: "Snowbelt Neighbors Resource Center", type: "Pop-up clinic", status: "Planning", inDays: 24, expectedAttendance: 35 },
  { title: "Region 3 partner forum", host: "Northwoods Commerce Council", type: "Partner forum", status: "Scheduled", inDays: 30, expectedAttendance: 15 },
]

function build(): PartnerEvent[] {
  const byName = new Map(partners.map((p) => [p.name, p]))
  return SEEDS.map((s, i) => {
    const host = byName.get(s.host)
    if (!host) throw new Error(`Unknown host: ${s.host}`)
    if (!host.services.hasEventSpace) throw new Error(`Host has no event space: ${s.host}`)
    return {
      id: `e-${String(i + 1).padStart(3, "0")}`,
      title: s.title,
      date: daysFromToday(s.inDays),
      hostPartnerId: host.id,
      region: host.region,
      type: s.type,
      status: s.status,
      expectedAttendance: s.expectedAttendance,
    }
  }).sort((a, b) => a.date.localeCompare(b.date))
}

export const events: PartnerEvent[] = build()
