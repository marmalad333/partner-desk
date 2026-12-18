import {
  TIERS,
  TRAINING_STATUSES,
  daysSinceContact,
  openRequestCount,
  type Partner,
} from "@/data"

/** One table row: the partner plus values derived for display and sorting. */
export interface PartnerRow {
  partner: Partner
  daysSince: number
  openRequests: number
}

export const SORT_KEYS = [
  "name",
  "tier",
  "region",
  "lastContact",
  "training",
  "openRequests",
  "languages",
] as const
export type SortKey = (typeof SORT_KEYS)[number]
export type SortDir = "asc" | "desc"
export interface SortState {
  key: SortKey
  dir: SortDir
}

export function toRows(partners: readonly Partner[], now: Date): PartnerRow[] {
  return partners.map((partner) => ({
    partner,
    daysSince: daysSinceContact(partner, now),
    openRequests: openRequestCount(partner.id),
  }))
}

/** Case-insensitive substring match on name, city, region, and contact. */
export function matchesSearch(partner: Partner, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = [
    partner.name,
    partner.city,
    String(partner.region),
    `region ${partner.region}`,
    partner.contact.name,
    partner.contact.email,
  ]
  return haystack.some((field) => field.toLowerCase().includes(q))
}

const byName = (a: PartnerRow, b: PartnerRow) => a.partner.name.localeCompare(b.partner.name)

const compareBy: Record<SortKey, (a: PartnerRow, b: PartnerRow) => number> = {
  name: byName,
  tier: (a, b) => TIERS.indexOf(a.partner.tier) - TIERS.indexOf(b.partner.tier),
  region: (a, b) => a.partner.region - b.partner.region,
  lastContact: (a, b) => a.daysSince - b.daysSince,
  training: (a, b) =>
    TRAINING_STATUSES.indexOf(a.partner.trainingStatus) -
    TRAINING_STATUSES.indexOf(b.partner.trainingStatus),
  openRequests: (a, b) => a.openRequests - b.openRequests,
  languages: (a, b) => a.partner.services.languages.length - b.partner.services.languages.length,
}

/** Sorts by the chosen column; ties always fall back to name A–Z. */
export function sortRows(rows: readonly PartnerRow[], { key, dir }: SortState): PartnerRow[] {
  const sign = dir === "asc" ? 1 : -1
  return [...rows].sort((a, b) => sign * compareBy[key](a, b) || byName(a, b))
}

export function formatDaysAgo(days: number): string {
  if (days <= 0) return "Today"
  if (days === 1) return "Yesterday"
  return `${days} days ago`
}
