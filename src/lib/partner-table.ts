import {
  TIERS,
  TRAINING_STATUSES,
  daysOverdue,
  daysSinceContact,
  openRequestCount,
  type ContactMethod,
  type Partner,
  type PartnerRequest,
  type Tier,
  type TrainingStatus,
} from "@/data"

/** One table row: the partner plus values derived for display and sorting. */
export interface PartnerRow {
  partner: Partner
  daysSince: number
  /** Days past the tier's check-in cadence; 0 when not overdue. */
  daysOverdue: number
  openRequests: number
}

export const SORT_KEYS = [
  "name",
  "tier",
  "region",
  "lastContact",
  "daysOverdue",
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

/** Pass `requests` (from useCrm) so open request counts follow on-screen status changes. */
export function toRows(
  partners: readonly Partner[],
  now: Date,
  requests?: readonly PartnerRequest[],
): PartnerRow[] {
  return partners.map((partner) => ({
    partner,
    daysSince: daysSinceContact(partner, now),
    daysOverdue: daysOverdue(partner, now),
    openRequests: openRequestCount(partner.id, requests),
  }))
}

// ---- Views (tabs on /partners) -----------------------------------------------

export const PARTNER_VIEWS = ["all", "overdue", "requests"] as const
export type PartnerView = (typeof PARTNER_VIEWS)[number]

export const PARTNER_VIEW_LABELS: Record<PartnerView, string> = {
  all: "All partners",
  overdue: "Overdue for check-in",
  requests: "Open requests",
}

/** Each view's starting sort: the overdue view leads with whoever has waited longest. */
export const PARTNER_VIEW_SORT: Record<PartnerView, SortState> = {
  all: { key: "name", dir: "asc" },
  overdue: { key: "daysOverdue", dir: "desc" },
  requests: { key: "openRequests", dir: "desc" },
}

export function viewFromParams(params: URLSearchParams): PartnerView {
  const v = params.get("view")
  return (PARTNER_VIEWS as readonly string[]).includes(v ?? "") ? (v as PartnerView) : "all"
}

export function rowsForView(rows: readonly PartnerRow[], view: PartnerView): PartnerRow[] {
  if (view === "overdue") return rows.filter((r) => r.daysOverdue > 0)
  if (view === "requests") return rows.filter((r) => r.openRequests > 0)
  return [...rows]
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
  daysOverdue: (a, b) => a.daysOverdue - b.daysOverdue,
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

// ---- Filters ----------------------------------------------------------------

/** "any" means the filter is off. Region is a string so it can be a Select value. */
export interface PartnerFilters {
  tier: Tier | "any"
  region: string
  training: TrainingStatus | "any"
  language: string
  eventSpace: boolean
  computers: boolean
}

export const NO_FILTERS: PartnerFilters = {
  tier: "any",
  region: "any",
  training: "any",
  language: "any",
  eventSpace: false,
  computers: false,
}

export const activeFilterCount = (f: PartnerFilters) =>
  (Object.keys(NO_FILTERS) as (keyof PartnerFilters)[]).filter((k) => f[k] !== NO_FILTERS[k]).length

/** Languages offered by any partner: English first, then A–Z. */
export function languageOptions(partners: readonly Partner[]): string[] {
  const all = new Set(partners.flatMap((p) => p.services.languages))
  return [...all].sort((a, b) => (a === "English" ? -1 : b === "English" ? 1 : a.localeCompare(b)))
}

export function matchesFilters(p: Partner, f: PartnerFilters): boolean {
  return (
    (f.tier === "any" || p.tier === f.tier) &&
    (f.region === "any" || String(p.region) === f.region) &&
    (f.training === "any" || p.trainingStatus === f.training) &&
    (f.language === "any" || p.services.languages.includes(f.language)) &&
    (!f.eventSpace || p.services.hasEventSpace) &&
    (!f.computers || p.services.hasComputers)
  )
}

/** "by call", "by email", "in person", "at a forum": how a last contact happened, as a phrase. */
export function contactMethodPhrase(method: ContactMethod): string {
  return method === "in person" ? "in person" : method === "forum" ? "at a forum" : `by ${method}`
}

/** Filters as URL search params, so a filtered view survives Back and can be shared. */
export function filtersFromParams(params: URLSearchParams): PartnerFilters {
  const tier = params.get("tier")
  const training = params.get("training")
  return {
    tier: (TIERS as readonly string[]).includes(tier ?? "") ? (tier as Tier) : "any",
    region: params.get("region") ?? "any",
    training: (TRAINING_STATUSES as readonly string[]).includes(training ?? "") ? (training as TrainingStatus) : "any",
    language: params.get("language") ?? "any",
    eventSpace: params.get("space") === "1",
    computers: params.get("computers") === "1",
  }
}

/** Writes filters into params, leaving any other params (such as the view) as they are. */
export function filtersToParams(f: PartnerFilters, params: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(params)
  const set = (key: string, value: string | null) => (value === null ? next.delete(key) : next.set(key, value))
  set("tier", f.tier === "any" ? null : f.tier)
  set("region", f.region === "any" ? null : f.region)
  set("training", f.training === "any" ? null : f.training)
  set("language", f.language === "any" ? null : f.language)
  set("space", f.eventSpace ? "1" : null)
  set("computers", f.computers ? "1" : null)
  return next
}
