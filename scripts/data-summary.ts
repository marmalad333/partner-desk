// Prints a summary of the shared fake data. Run: node scripts/data-summary.ts
import { CHECK_IN_CADENCE_DAYS } from "../src/config/cadence.ts"
import { calendarDaysBetween } from "../src/data/dates.ts"
import {
  REQUEST_STATUSES, REQUEST_TYPES, TIERS, TRAINING_STATUSES,
  daysOverdue, daysSinceContact, isOverdue, openRequestCount, partners, requests,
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
