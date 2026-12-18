import { int, mulberry32, weighted } from "../lib/random.ts"
import { daysAgo } from "./dates.ts"
import { partners } from "./partners.ts"
import type { PartnerRequest, RequestStatus, RequestType, Tier } from "./types.ts"

interface Seed {
  type: RequestType
  status: RequestStatus
  description: string
  /** Pin "today" for a couple of New requests. */
  today?: boolean
  /** Pin to a specific partner by name when the request only makes sense there. */
  partner?: string
}

const SEEDS: Seed[] = [
  // New (8): two arrived today
  { type: "Training", status: "New", today: true, description: "Our clients keep asking what 'base period' means." },
  { type: "Materials", status: "New", today: true, description: "Can we get the work search handout in Arabic?", partner: "Crescent Gate Family Resource Center" },
  { type: "Event support", status: "New", description: "Can someone present at our job fair next month?" },
  { type: "Training", status: "New", description: "New volunteer starts Monday and needs the intro training." },
  { type: "Other", status: "New", description: "A client got a letter saying they were overpaid. Who do they call?" },
  { type: "Materials", status: "New", description: "We're out of the printed claim checklists." },
  { type: "Event support", status: "New", description: "Plant closing nearby. Could we hold an info night together?" },
  { type: "Training", status: "New", description: "How should we explain partial unemployment to part-time workers?" },

  // In progress (12)
  { type: "Training", status: "In progress", description: "Refresher on identity verification steps for our staff." },
  { type: "Materials", status: "In progress", description: "Large-print version of the 'How to file' guide for seniors." },
  { type: "Event support", status: "In progress", description: "Help planning a Saturday claim clinic in our gym.", partner: "Summit Street Rec Center" },
  { type: "Other", status: "In progress", description: "Our account on the partner forum stopped working." },
  { type: "Training", status: "In progress", description: "Walk-through of the appeals process for our case managers." },
  { type: "Materials", status: "In progress", description: "Spanish poster for our lobby about filing weekly.", partner: "Casa Girasol Community Hub" },
  { type: "Event support", status: "In progress", description: "Need a speaker for our seasonal layoff session in October." },
  { type: "Training", status: "In progress", description: "Clients are confused about what counts as a work search activity." },
  { type: "Materials", status: "In progress", description: "Bengali translation of the claimant rights one-pager.", partner: "Padma River Neighbors Association" },
  { type: "Other", status: "In progress", description: "Can we list our clinic hours on the agency website?" },
  { type: "Training", status: "In progress", description: "Short video we can show at our front desk while people wait." },
  { type: "Event support", status: "In progress", description: "Looking for a co-host for a fraud and scam awareness night." },

  // Waiting on agency (8)
  { type: "Other", status: "Waiting on agency", description: "Clients say the phone line drops them after an hour on hold." },
  { type: "Materials", status: "Waiting on agency", description: "Updated flyer after the benefit amount changed?" },
  { type: "Training", status: "Waiting on agency", description: "Are we allowed to help clients upload documents for them?" },
  { type: "Other", status: "Waiting on agency", description: "Asking for a contact for employer-side questions." },
  { type: "Materials", status: "Waiting on agency", description: "Vietnamese version of the 'What happens next' sheet.", partner: "Lotus Path Vietnamese Mutual Aid" },
  { type: "Event support", status: "Waiting on agency", description: "Can an agency staffer attend our tribal community gathering?", partner: "Kettle River Native Family Pathways" },
  { type: "Training", status: "Waiting on agency", description: "Guidance on helping clients who don't have an email address." },
  { type: "Other", status: "Waiting on agency", description: "Data-sharing question: can we track which clients we helped?" },

  // Closed (12)
  { type: "Training", status: "Closed", description: "Intro training for two new staff members." },
  { type: "Materials", status: "Closed", description: "50 copies of the claim checklist for our resource fair." },
  { type: "Event support", status: "Closed", description: "Table at our back-to-school night." },
  { type: "Other", status: "Closed", description: "Update our main contact to the new program director." },
  { type: "Training", status: "Closed", description: "What should clients do if they start a new part-time job?" },
  { type: "Materials", status: "Closed", description: "Business cards for the partner help line." },
  { type: "Event support", status: "Closed", description: "Help running a computer lab hour for claimants.", partner: "Fieldstone Library & Learning Lab" },
  { type: "Training", status: "Closed", description: "Explaining the difference between quitting and being laid off." },
  { type: "Other", status: "Closed", description: "Clients asked whether severance pay affects their claim." },
  { type: "Materials", status: "Closed", description: "Arabic version of the filing timeline.", partner: "Date Palm Family Services" },
  { type: "Event support", status: "Closed", description: "Speaker for our library's career week.", partner: "Meadowlark Branch Library" },
  { type: "Training", status: "Closed", description: "Lunch-and-learn for library reference staff.", partner: "Clover Hill Library" },
]

const AGE_RANGE: Record<RequestStatus, [number, number]> = {
  New: [1, 6],
  "In progress": [3, 30],
  "Waiting on agency": [7, 45],
  Closed: [20, 120],
}

// Full-service and Referral partners send most requests.
const TIER_WEIGHT: Record<Tier, number> = { "Full-service": 3, Referral: 2, Host: 0.7 }

function build(): PartnerRequest[] {
  const rng = mulberry32(4401)
  const options = partners.map((p) => [p.id, TIER_WEIGHT[p.tier]] as const)

  const idByName = new Map(partners.map((p) => [p.name, p.id]))

  const built = SEEDS.map((s, i) => {
    const [min, max] = AGE_RANGE[s.status]
    const age = s.today ? 0 : int(rng, min, max)
    const randomPartner = weighted(rng, options)
    const pinned = s.partner ? idByName.get(s.partner) : undefined
    if (s.partner && !pinned) throw new Error(`Unknown partner: ${s.partner}`)
    return {
      // IDs follow seed order so they don't depend on the time of day.
      id: `r-${String(i + 1).padStart(3, "0")}`,
      partnerId: pinned ?? randomPartner,
      submittedAt: daysAgo(age, int(rng, 8, 17), int(rng, 0, 59)).toISOString(),
      type: s.type,
      description: s.description,
      status: s.status,
    }
  })

  // Newest first.
  return built.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
}

export const requests: PartnerRequest[] = build()
