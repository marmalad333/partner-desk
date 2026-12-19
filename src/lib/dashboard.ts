import {
  REGIONS,
  isOverdue,
  TIERS,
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

/** "Region 2", "Regions 2 and 3", "Regions 2, 3, and 5". */
export function formatRegionList(regions: readonly Region[]): string {
  if (regions.length === 0) return "None"
  if (regions.length === 1) return `Region ${regions[0]}`
  if (regions.length === 2) return `Regions ${regions[0]} and ${regions[1]}`
  return `Regions ${regions.slice(0, -1).join(", ")}, and ${regions[regions.length - 1]}`
}

export function pluralize(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`
}

export interface OverdueSummary {
  total: number
  byTier: Record<Tier, number>
}

/** Partners past their tier's check-in cadence (src/config), counted by tier. */
export function overdueSummary(partners: readonly Partner[], now: Date): OverdueSummary {
  const overdue = partners.filter((p) => isOverdue(p, now))
  const byTier = Object.fromEntries(
    TIERS.map((t) => [t, overdue.filter((p) => p.tier === t).length]),
  ) as Record<Tier, number>
  return { total: overdue.length, byTier }
}
