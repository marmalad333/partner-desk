// Prints a summary of the shared fake data. Run: node scripts/data-summary.ts
import { CHECK_IN_CADENCE_DAYS } from "../src/config/cadence.ts"
import { calendarDaysBetween } from "../src/data/dates.ts"
import {
  ACTIVITY_TYPES, EVENT_STATUSES, EVENT_TYPES, PIPELINE_SOURCES, PIPELINE_STAGES,
  REQUEST_STATUSES, REQUEST_TYPES, TIERS, TRAINING_STATUSES,
  activities, activityFor, contacts, contactsFor, currentUser, daysOverdue, daysSinceContact,
  events, isOverdue, moduleById, openRequestCount, partnerLocations, partners, prospects,
  prsStaff, requests, staffById, trainingModules,
} from "../src/data/index.ts"

const now = new Date()
const count = <T>(items: T[], f: (t: T) => boolean) => items.filter(f).length
const line = (label: string, value: unknown) => console.log(`  ${label.padEnd(28)} ${value}`)

console.log(`Generated relative to ${now.toDateString()}\n`)

console.log(`PARTNERS (${partners.length})`)
for (const t of TIERS) line(`${t} (cadence ${CHECK_IN_CADENCE_DAYS[t]}d)`, count(partners, (p) => p.tier === t))
line("By region", Array.from({ length: 10 }, (_, i) => `R${i + 1}:${count(partners, (p) => p.region === i + 1)}`).join(" "))

console.log("\nTRAINING BY TIER")
for (const t of TIERS)
  line(t, TRAINING_STATUSES.map((s) => `${s}: ${count(partners, (p) => p.tier === t && p.trainingStatus === s)}`).join(", "))

console.log("\nSERVICES")
line("Event space", count(partners, (p) => p.services.hasEventSpace))
line("Computers", count(partners, (p) => p.services.hasComputers))
line("Host w/o space or computers", count(partners, (p) => p.tier === "Host" && !p.services.hasEventSpace && !p.services.hasComputers))
line("Full-service w/o computers", count(partners, (p) => p.tier === "Full-service" && !p.services.hasComputers))
const langs = new Map<string, number>()
partners.flatMap((p) => p.services.languages).forEach((l) => langs.set(l, (langs.get(l) ?? 0) + 1))
line("Languages", [...langs].sort((a, b) => b[1] - a[1]).map(([l, n]) => `${l} ${n}`).join(", "))

const overdue = partners.filter((p) => isOverdue(p, now)).sort((a, b) => daysOverdue(b, now) - daysOverdue(a, now))
console.log(`\nOVERDUE FOR CHECK-IN (${overdue.length})`)
for (const t of TIERS) {
  const d = overdue.filter((p) => p.tier === t).map((p) => daysOverdue(p, now))
  line(t, d.length ? `${d.length}  (${Math.min(...d)}–${Math.max(...d)} days over)` : 0)
}
for (const p of overdue)
  console.log(`    ${String(daysOverdue(p, now)).padStart(4)}d over  ${p.tier.padEnd(13)} ${p.name} (last contact ${daysSinceContact(p, now)}d ago)`)

console.log(`\nREQUESTS (${requests.length})`)
for (const s of REQUEST_STATUSES) line(s, count(requests, (r) => r.status === s))
line("New, submitted today", count(requests, (r) => r.status === "New" && calendarDaysBetween(new Date(r.submittedAt), now) === 0))
line("By type", REQUEST_TYPES.map((t) => `${t}: ${count(requests, (r) => r.type === t)}`).join(", "))
const withOpen = partners.filter((p) => openRequestCount(p.id) > 0)
line("Partners with open requests", withOpen.length)
line("Max open for one partner", Math.max(...withOpen.map((p) => openRequestCount(p.id))))
line("Open requests by tier", TIERS.map((t) => `${t}: ${withOpen.filter((p) => p.tier === t).reduce((n, p) => n + openRequestCount(p.id), 0)}`).join(", "))

// ---- CRM data ----------------------------------------------------------------

const problems: string[] = []
const check = (ok: boolean, msg: string) => ok || problems.push(msg)
const PHONE = /^\(\d{3}\) 555-01\d{2}$/
const EMAIL = /@([a-z0-9-]+\.)*example\.org$/
const today = localDate(now)
function localDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
const partnerIds = new Set(partners.map((p) => p.id))

console.log(`\nTEAM (${prsStaff.length} PRS)`)
for (const s of prsStaff) line(s.name + (s.id === currentUser.id ? " (current user)" : ""), `${count(activities, (a) => a.loggedBy === s.id)} activity entries logged`)

console.log(`\nCONTACTS (${contacts.length})`)
const perPartner = partners.map((p) => contactsFor(p.id).length)
line("Per partner", [1, 2, 3].map((n) => `${n}: ${perPartner.filter((c) => c === n).length}`).join(", "))
line("Preferred method", ["call", "email", "text"].map((m) => `${m}: ${count(contacts, (c) => c.preferredMethod === m)}`).join(", "))
for (const p of partners) {
  const cs = contactsFor(p.id)
  const primaries = cs.filter((c) => c.primary)
  check(cs.length >= 1 && cs.length <= 3, `${p.id} has ${cs.length} contacts`)
  check(primaries.length === 1, `${p.id} has ${primaries.length} primary contacts`)
  const pc = primaries[0]
  check(pc?.name === p.contact.name && pc?.email === p.contact.email && pc?.phone === p.contact.phone, `${p.id} primary contact differs from Partner.contact`)
}
for (const c of contacts) {
  check(PHONE.test(c.phone), `bad phone ${c.phone}`)
  check(EMAIL.test(c.email), `bad email ${c.email}`)
}
const allPhones = [...contacts.map((c) => c.phone), ...prospects.map((p) => p.contact.phone)]
check(new Set(allPhones).size === allPhones.length, "duplicate phone numbers")

console.log(`\nLOCATIONS (${partnerLocations.length})`)
const lats = partnerLocations.map((l) => l.lat), lngs = partnerLocations.map((l) => l.lng)
line("Lat range", `${Math.min(...lats)} to ${Math.max(...lats)}`)
line("Lng range", `${Math.min(...lngs)} to ${Math.max(...lngs)}`)
const pins = new Set(partnerLocations.map((l) => `${l.lat},${l.lng}`))
line("Distinct pins", pins.size)
check(pins.size === partnerLocations.length, "map pins stack")
check(partnerLocations.every((l) => partnerIds.has(l.partnerId)), "location for unknown partner")
line("Example", `${partnerLocations[0].street}, ${partnerLocations[0].city}, MI`)

console.log(`\nACTIVITY (${activities.length})`)
const perP = partners.map((p) => activityFor(p.id).length)
line("Per partner", `${Math.min(...perP)}–${Math.max(...perP)}`)
line("By type", ACTIVITY_TYPES.map((t) => `${t}: ${count(activities, (a) => a.type === t)}`).join(", "))
let newestMatches = 0
for (const p of partners) {
  const log = activityFor(p.id)
  // 3–10 seeded entries per partner, plus a few hand-written ones for the past week (IDs "-wNN").
  const seeded = log.filter((a) => !/-w\d+$/.test(a.id))
  check(seeded.length >= 3 && seeded.length <= 10, `${p.id} has ${seeded.length} seeded activity entries`)
  const newest = log[0]
  if (newest?.at === p.lastContactAt) newestMatches++
  check(newest?.at === p.lastContactAt, `${p.id} newest activity != lastContactAt`)
  check(log.slice(1).every((a) => a.at < p.lastContactAt), `${p.id} has activity after its last contact`)
}
line("Newest = lastContactAt", `${newestMatches} of ${partners.length}`)
check(activities.every((a) => staffById.has(a.loggedBy)), "activity logged by unknown PRS")
check(activities.every((a) => (a.type === "training assigned") === Boolean(a.moduleId && moduleById.has(a.moduleId))), "training assigned entry without a valid module")

console.log("\nREQUEST DETAILS")
const training = requests.filter((r) => r.type === "Training")
const eventReqs = requests.filter((r) => r.type === "Event support")
line("Training with questions", `${count(training, (r) => (r.questions?.length ?? 0) > 0)} of ${training.length}`)
line("Event support with details", `${count(eventReqs, (r) => Boolean(r.event))} of ${eventReqs.length}`)
const openEvents = eventReqs.filter((r) => r.status !== "Closed")
line("Open event requests in future", `${count(openEvents, (r) => r.event!.preferredDate > today)} of ${openEvents.length}`)
const qs = new Map<string, number>()
training.flatMap((r) => r.questions ?? []).forEach((q) => qs.set(q, (qs.get(q) ?? 0) + 1))
line("Most asked", [...qs].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([q, n]) => `"${q}" (${n})`).join(", "))

console.log(`\nTRAINING MODULES (${trainingModules.length})`)
for (const m of trainingModules) line(m.title, `${m.minutes} min · ${m.tiers.join(", ")}`)

console.log(`\nEVENTS (${events.length})`)
line("Upcoming / recent", `${count(events, (e) => e.date >= today)} / ${count(events, (e) => e.date < today)}`)
line("By type", EVENT_TYPES.map((t) => `${t}: ${count(events, (e) => e.type === t)}`).join(", "))
line("By status", EVENT_STATUSES.map((s) => `${s}: ${count(events, (e) => e.status === s)}`).join(", "))
check(events.every((e) => partnerIds.has(e.hostPartnerId)), "event with unknown host")
const partnerById = new Map(partners.map((p) => [p.id, p]))
for (const e of events) {
  const host = partnerById.get(e.hostPartnerId)!
  check(!isOverdue(host, now), `${e.id} host ${host.name} is overdue`)
  if (e.date < today) check(localDate(new Date(host.lastContactAt)) >= e.date, `${e.id} host's last contact is before the event`)
}
for (const r of requests) {
  const closed = r.status === "Closed"
  check(closed === Boolean(r.closedAt), `${r.id} closedAt doesn't match its status`)
  if (r.closedAt) check(r.closedAt > r.submittedAt && new Date(r.closedAt) <= now, `${r.id} closed before it was submitted or in the future`)
}
check(events.every((e) => (e.date < today) === (e.status === "Completed" || e.status === "Canceled")), "event status doesn't match its date")

console.log(`\nPIPELINE (${prospects.length})`)
line("By stage", PIPELINE_STAGES.map((s) => `${s}: ${count(prospects, (p) => p.stage === s)}`).join(", "))
line("By source", PIPELINE_SOURCES.map((s) => `${s}: ${count(prospects, (p) => p.source === s)}`).join(", "))
line("Next step due today", count(prospects, (p) => p.nextStepDate === today))
line("Regions 2 and 3", count(prospects, (p) => p.region === 2 || p.region === 3))
const partnerNames = new Set(partners.map((p) => p.name.toLowerCase()))
const firstTwo = (n: string) => n.toLowerCase().split(" ").slice(0, 2).join(" ")
const partnerStarts = new Set(partners.map((p) => firstTwo(p.name)))
check(prospects.every((p) => !partnerNames.has(p.orgName.toLowerCase()) && !partnerStarts.has(firstTwo(p.orgName))), "prospect name is too close to a partner's")
check(prospects.every((p) => PHONE.test(p.contact.phone) && EMAIL.test(p.contact.email)), "bad prospect contact")
check(prospects.every((p) => staffById.has(p.owner)), "prospect with unknown owner")
for (const p of prospects) {
  const h = p.history
  check(h.length > 0 && h.at(-1)!.stage === p.stage, `${p.id} history doesn't end at its stage`)
  check(h.every((m, i) => i === 0 || (m.at > h[i - 1].at && PIPELINE_STAGES.indexOf(m.stage) > PIPELINE_STAGES.indexOf(h[i - 1].stage))), `${p.id} history out of order`)
  check(h.every((m) => new Date(m.at) <= now && staffById.has(m.by)), `${p.id} history in the future or by unknown PRS`)
}

console.log("\nTHIS WEEK (last 7 days)")
const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)
const inWeek = (iso?: string) => Boolean(iso) && new Date(iso!) >= weekStart
line("Requests opened", count(requests, (r) => inWeek(r.submittedAt)))
line("Requests closed", count(requests, (r) => inWeek(r.closedAt)))
line("Activity logged", count(activities, (a) => inWeek(a.at)))
line("Trainings assigned", count(activities, (a) => a.type === "training assigned" && inWeek(a.at)))
line("Events held", count(events, (e) => e.status === "Completed" && e.date >= localDate(weekStart)))
line("Pipeline moves", prospects.reduce((n, p) => n + p.history.slice(1).filter((m) => inWeek(m.at)).length, 0))
line(`  ${currentUser.name}`, `${count(activities, (a) => a.loggedBy === currentUser.id && inWeek(a.at))} activity entries`)

console.log(`\nCHECKS: ${problems.length ? `${problems.length} FAILED` : "all passed"}`)
for (const p of problems.slice(0, 20)) console.log(`  ✗ ${p}`)
if (problems.length) process.exitCode = 1
