import {
  REGIONS,
  TIERS,
  daysOverdue,
  type Partner,
  type PartnerRequest,
  type Region,
  type RequestStatus,
  type Tier,
} from "@/data"
import { calendarDaysBetween } from "@/data/dates"

/** On-screen status changes, keyed by request id. Laid over the shared data, never copied into it. */
export type StatusOverrides = Readonly<Record<string, RequestStatus>>

export const OPEN_STATUSES = ["New", "In progress", "Waiting on agency"] as const satisfies readonly RequestStatus[]
export type OpenStatus = (typeof OPEN_STATUSES)[number]

export function withStatus(
  requests: readonly PartnerRequest[],
  overrides: StatusOverrides,
): PartnerRequest[] {
  return requests.map((r) => (overrides[r.id] ? { ...r, status: overrides[r.id] } : r))
}

const isOpen = (r: PartnerRequest) => r.status !== "Closed"

/** Open requests: New first, then the rest; oldest first within each group. */
export function openQueue(requests: readonly PartnerRequest[]): PartnerRequest[] {
  return requests
    .filter(isOpen)
    .sort(
      (a, b) =>
        Number(b.status === "New") - Number(a.status === "New") ||
        a.submittedAt.localeCompare(b.submittedAt),
    )
}

export interface RequestSummary {
  open: number
  byStatus: Record<OpenStatus, number>
  newToday: number
  /** Calendar days since the oldest Waiting on agency request was sent; null if none. */
  oldestWaitingDays: number | null
}

export function requestSummary(requests: readonly PartnerRequest[], now: Date): RequestSummary {
  const open = requests.filter(isOpen)
  const byStatus = Object.fromEntries(
    OPEN_STATUSES.map((s) => [s, open.filter((r) => r.status === s).length]),
  ) as Record<OpenStatus, number>
  const daysOld = (r: PartnerRequest) => calendarDaysBetween(new Date(r.submittedAt), now)
  const waitingAges = open.filter((r) => r.status === "Waiting on agency").map(daysOld)
  return {
    open: open.length,
    byStatus,
    newToday: open.filter((r) => r.status === "New" && daysOld(r) === 0).length,
    oldestWaitingDays: waitingAges.length ? Math.max(...waitingAges) : null,
  }
}

export interface OverdueSummary {
  /** Partners whose last contact is older than their tier's check-in cadence. */
  count: number
  /** Days past cadence for the most overdue partner; null if none are overdue. */
  mostDaysOverdue: number | null
}

export function overdueSummary(partners: readonly Partner[], now: Date): OverdueSummary {
  const overdue = partners.map((p) => daysOverdue(p, now)).filter((d) => d > 0)
  return { count: overdue.length, mostDaysOverdue: overdue.length ? Math.max(...overdue) : null }
}

export type RegionCoverage = { region: Region; label: string; total: number } & Record<Tier, number>

export function coverageByRegion(partners: readonly Partner[]): RegionCoverage[] {
  return REGIONS.map((region) => {
    const inRegion = partners.filter((p) => p.region === region)
    const counts = Object.fromEntries(
      TIERS.map((t) => [t, inRegion.filter((p) => p.tier === t).length]),
    ) as Record<Tier, number>
    return { region, label: `Region ${region}`, total: inRegion.length, ...counts }
  })
}

export function regionsWithoutFullService(coverage: readonly RegionCoverage[]): Region[] {
  return coverage.filter((c) => c["Full-service"] === 0).map((c) => c.region)
}

export interface TierTraining {
  tier: Tier
  total: number
  complete: number
  inProgress: number
}

export function trainingByTier(partners: readonly Partner[]): TierTraining[] {
  return TIERS.map((tier) => {
    const inTier = partners.filter((p) => p.tier === tier)
    return {
      tier,
      total: inTier.length,
      complete: inTier.filter((p) => p.trainingStatus === "Complete").length,
      inProgress: inTier.filter((p) => p.trainingStatus === "In progress").length,
    }
  })
}

/** "Region 2", "Region 2 and Region 3", "Region 2, Region 3, and Region 5". */
export function formatRegionList(regions: readonly Region[]): string {
  const names = regions.map((r) => `Region ${r}`)
  if (names.length === 0) return "None"
  if (names.length <= 2) return names.join(" and ")
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`
}

export function pluralize(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`
}

/** "Good morning" before noon, "Good afternoon" until 6 p.m., then "Good evening". */
export function greeting(now: Date): string {
  const h = now.getHours()
  if (h < 12) return "Good morning"
  if (h < 18) return "Good afternoon"
  return "Good evening"
}
