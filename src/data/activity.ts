import { int, mulberry32, pick, weighted, type Rng } from "../lib/random.ts"
import { calendarDaysBetween, daysAgo } from "./dates.ts"
import { trainingModules } from "./modules.ts"
import { partners } from "./partners.ts"
import { PRS_BY_REGION, prsStaff } from "./team.ts"
import type { Activity, ActivityType, ContactMethod, Partner } from "./types.ts"

// The newest entry for each partner IS its last contact: same timestamp as Partner.lastContactAt,
// and a type that matches Partner.lastContactMethod. Older entries are always earlier,
// so nothing here changes who is overdue.

const TYPE_FOR_METHOD: Record<ContactMethod, ActivityType> = {
  call: "call",
  email: "email",
  "in person": "meeting",
  forum: "event",
}

const CALL = [
  "Check-in call about staffing changes before the busy season.",
  "Call about questions on the new claim portal.",
  "Talked through how their computer lab is being used.",
  "Call about volunteer turnover and who needs training.",
  "Heard about upcoming layoffs in the area; shared the event request form.",
  "Quick call: they're running low on printed checklists.",
  "Returned their call about a claimant's appeal question.",
]
const EMAIL = [
  "Sent the updated work search handout.",
  "Shared the partner newsletter and next forum date.",
  "Replied about how to reach the employer help line.",
  "Sent translated one-pagers they asked for.",
  "Followed up on last month's request; confirmed it's resolved.",
  "Sent a reminder about privacy rules when helping claimants.",
]
const MEETING = [
  "Site visit: walked through their intake process.",
  "Met with their director to plan the next quarter.",
  "In-person check-in; reviewed which services they offer.",
  "Toured their space for a possible pop-up clinic.",
  "Met with new staff to introduce the partner program.",
]
const EVENT = (p: Partner) => [
  `Attended the Region ${p.region} partner forum.`,
  "Co-hosted a pop-up claim clinic.",
  `Talked with their team at the Region ${p.region} partner forum.`,
  "Staffed a table at their community resource fair.",
]

function summaryFor(rng: Rng, type: ActivityType, p: Partner): { summary: string; moduleId?: string } {
  switch (type) {
    case "call":
      return { summary: pick(rng, CALL) }
    case "email":
      return { summary: pick(rng, EMAIL) }
    case "meeting":
      return { summary: pick(rng, MEETING) }
    case "event":
      return { summary: pick(rng, EVENT(p)) }
    case "training assigned": {
      const m = pick(rng, trainingModules.filter((m) => m.tiers.includes(p.tier)))
      return { summary: `Assigned “${m.title}” to their staff.`, moduleId: m.id }
    }
    case "request update":
      // Not generated in seed data; only logged on screen.
      return { summary: "Updated a request." }
  }
}

export const assignedSummary = (who: string, moduleTitle: string, partnerName: string) =>
  `${who} assigned “${moduleTitle}” to ${partnerName}.`

const OLDER_TYPES = [
  ["call", 0.3],
  ["email", 0.3],
  ["meeting", 0.15],
  ["training assigned", 0.15],
  ["event", 0.1],
] as const

function build(): Activity[] {
  const rng = mulberry32(6021)
  const all: Activity[] = []

  for (const p of partners) {
    const owner = PRS_BY_REGION[p.region]
    const loggedBy = () => (rng() < 0.8 ? owner : pick(rng, prsStaff).id)
    const count = int(rng, 3, 10)
    const newestDaysAgo = calendarDaysBetween(new Date(p.lastContactAt), new Date())
    const entries: Omit<Activity, "id">[] = []

    const newestType = TYPE_FOR_METHOD[p.lastContactMethod]
    entries.push({ partnerId: p.id, type: newestType, at: p.lastContactAt, loggedBy: owner, ...summaryFor(rng, newestType, p) })

    let days = newestDaysAgo
    for (let n = 1; n < count; n++) {
      days += int(rng, 6, 45)
      const type = weighted(rng, OLDER_TYPES)
      entries.push({
        partnerId: p.id,
        type,
        at: daysAgo(days, int(rng, 8, 17), int(rng, 0, 59)).toISOString(),
        loggedBy: loggedBy(),
        ...summaryFor(rng, type, p),
      })
    }

    // IDs count up from the oldest entry.
    entries.reverse().forEach((e, i) => all.push({ id: `${p.id}-a${String(i + 1).padStart(2, "0")}`, ...e }))
  }

  all.push(...weekExtras())

  // Entries the system writes name who did what: "Noemi Castellanos assigned “…” to Lotus Path …".
  const staffName = new Map(prsStaff.map((s) => [s.id, s.name]))
  const partnerName = new Map(partners.map((p) => [p.id, p.name]))
  for (const a of all) {
    if (a.type !== "training assigned") continue
    const title = trainingModules.find((m) => m.id === a.moduleId)?.title
    a.summary = assignedSummary(staffName.get(a.loggedBy)!, title!, partnerName.get(a.partnerId)!)
  }

  // Newest first.
  return all.sort((a, b) => b.at.localeCompare(a.at))
}

// A few more entries for the past week, so "This week" has a realistic mix. Each one comes
// before that partner's last contact, so last contact stays the newest entry.
const WEEK_EXTRAS: { partner: string; type: "call" | "email" | "training assigned"; hoursBefore: number; summary?: string; moduleId?: string }[] = [
  { partner: "Lotus Path Vietnamese Mutual Aid", type: "email", hoursBefore: 52, summary: "Sent the agenda for Thursday's visit and the Vietnamese filing guide." },
  { partner: "Lotus Path Vietnamese Mutual Aid", type: "training assigned", hoursBefore: 1, moduleId: "m-05" },
  { partner: "Cedar Hollow Workforce Alliance", type: "call", hoursBefore: 5, summary: "Confirmed the meeting time and who from their staff will attend." },
  { partner: "Cedar Hollow Workforce Alliance", type: "training assigned", hoursBefore: 1, moduleId: "m-06" },
  { partner: "Ridgeview Christian Outreach", type: "email", hoursBefore: 4, summary: "Shared the referral checklist ahead of the visit." },
  { partner: "Ridgeview Christian Outreach", type: "training assigned", hoursBefore: 2, moduleId: "m-07" },
  { partner: "Padma River Neighbors Association", type: "training assigned", hoursBefore: 3, moduleId: "m-04" },
  { partner: "Brightwater Employment Project", type: "call", hoursBefore: 26, summary: "Talked through the fraud-prevention session they want to co-host." },
]

function weekExtras(): Activity[] {
  return WEEK_EXTRAS.map((x, i) => {
    const p = partners.find((p) => p.name === x.partner)
    if (!p) throw new Error(`Unknown partner: ${x.partner}`)
    const m = x.moduleId ? trainingModules.find((m) => m.id === x.moduleId) : undefined
    if (x.moduleId && (!m || !m.tiers.includes(p.tier))) throw new Error(`Module ${x.moduleId} doesn't fit ${p.name}`)
    return {
      id: `${p.id}-w${String(i + 1).padStart(2, "0")}`,
      partnerId: p.id,
      type: x.type,
      at: new Date(new Date(p.lastContactAt).getTime() - x.hoursBefore * 3_600_000).toISOString(),
      summary: m ? `Assigned “${m.title}” to their staff.` : x.summary!,
      loggedBy: PRS_BY_REGION[p.region],
      ...(m && { moduleId: m.id }),
    }
  })
}

export const activities: Activity[] = build()
