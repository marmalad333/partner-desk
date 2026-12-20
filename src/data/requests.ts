import { int, mulberry32, weighted } from "../lib/random.ts"
import { calendarDaysBetween, daysAgo, daysFromToday } from "./dates.ts"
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

// Details for Training and Event support requests, keyed by request ID. Kept apart from SEEDS
// so adding them can't change the random draws above. Event dates are days from today.
const TRAINING_QUESTIONS: Record<string, string[]> = {
  "r-001": ["What does base period mean?", "Why don't my most recent wages count?", "Can a different set of quarters be used?"],
  "r-004": ["How do I start a new claim?", "What documents should I bring?", "How long until I get paid?"],
  "r-008": ["Can I get benefits if my hours were cut?", "Do I report gross or net pay each week?", "Will working part-time end my claim?"],
  "r-009": ["Why do I have to verify my identity again?", "What if my ID is expired?", "How long does verification take?"],
  "r-013": ["Why was my claim denied?", "How long do I have to appeal?", "What happens at a hearing?"],
  "r-016": ["What counts as a work search activity?", "How do I register for work?", "How many job contacts do I need each week?"],
  "r-019": ["How do I file my weekly certification?", "Why is my claim still pending?", "Where do I find my claimant ID?"],
  "r-023": ["How do I upload documents to my account?", "Can someone else submit papers for me?", "What file types are accepted?"],
  "r-027": ["Can I file without an email address?", "How will the agency contact me?", "Can I get letters by mail instead?"],
  "r-029": ["How do I start a new claim?", "What does 'pending' mean?", "When do I file my first weekly certification?"],
  "r-033": ["Do I have to report a new part-time job?", "Will my benefits stop if I start working?", "How do I report earnings?"],
  "r-036": ["Can I get benefits if I quit?", "What counts as being laid off?", "What if I was fired?"],
  "r-040": ["How do I register for work?", "Where can I use a computer to file?", "Why was my claim denied?"],
}

const EVENT_DETAILS: Record<string, { reason: string; inDays: number; expectedAttendance: number }> = {
  "r-003": { reason: "Annual community job fair; they want a claims table and a short talk.", inDays: 30, expectedAttendance: 150 },
  "r-007": { reason: "Seasonal layoffs expected at a nearby auto parts plant.", inDays: 18, expectedAttendance: 80 },
  "r-011": { reason: "Weekday hours don't work for many claimants; a Saturday clinic would.", inDays: 13, expectedAttendance: 60 },
  "r-015": { reason: "Seasonal layoffs at local resorts and orchards.", inDays: 27, expectedAttendance: 45 },
  "r-020": { reason: "Clients reported text-message scams pretending to be the agency.", inDays: 24, expectedAttendance: 35 },
  "r-026": { reason: "Community gathering; members asked about claims for seasonal work.", inDays: 34, expectedAttendance: 120 },
  "r-031": { reason: "Back-to-school night draws many families who recently lost hours.", inDays: -60, expectedAttendance: 200 },
  "r-035": { reason: "Claimants without home internet need time on computers with help nearby.", inDays: -40, expectedAttendance: 25 },
  "r-039": { reason: "Library career week; a session on filing a claim was the top request.", inDays: -75, expectedAttendance: 60 },
}

// When each Closed request was closed, in days ago. Capped to after it was submitted.
const CLOSED_DAYS_AGO: Record<string, number> = {
  "r-029": 2, "r-030": 5, "r-031": 40, "r-032": 6, "r-033": 25, "r-034": 3,
  "r-035": 30, "r-036": 11, "r-037": 45, "r-038": 9, "r-039": 60, "r-040": 14,
}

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

  const built: PartnerRequest[] = SEEDS.map((s, i) => {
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

  for (const r of built) {
    const questions = TRAINING_QUESTIONS[r.id]
    const event = EVENT_DETAILS[r.id]
    if (questions) r.questions = questions
    if (event)
      r.event = {
        reason: event.reason,
        preferredDate: daysFromToday(event.inDays),
        expectedAttendance: event.expectedAttendance,
      }
    if (r.status === "Closed") {
      const submittedDaysAgo = calendarDaysBetween(new Date(r.submittedAt), new Date())
      const days = Math.min(CLOSED_DAYS_AGO[r.id], submittedDaysAgo - 1)
      r.closedAt = daysAgo(days, 15, 30).toISOString()
    } else if (CLOSED_DAYS_AGO[r.id] !== undefined) throw new Error(`Closed date on an open request: ${r.id}`)
    if ((r.type === "Training") !== Boolean(questions)) throw new Error(`Training questions mismatch: ${r.id}`)
    if ((r.type === "Event support") !== Boolean(event)) throw new Error(`Event details mismatch: ${r.id}`)
  }

  // Newest first.
  return built.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
}

export const requests: PartnerRequest[] = build()
