import { int, mulberry32 } from "../lib/random.ts"
import { contacts } from "./contacts.ts"
import { daysAgo, daysFromToday } from "./dates.ts"
import { CITIES } from "./partners.ts"
import { PRS_BY_REGION } from "./team.ts"
import { PIPELINE_STAGES, type PipelineSource, type PipelineStage, type Prospect, type StageMove, type Tier } from "./types.ts"

// Fictional organizations that may become partners. Several are in Regions 2 and 3,
// which have no Full-service partner today.

interface Seed {
  orgName: string
  city: keyof typeof CITIES
  likelyTier: Tier
  contact: string
  source: PipelineSource
  stage: PipelineStage
  nextStep: string
  /** Days from today. */
  inDays: number
}

const SEEDS: Seed[] = [
  { orgName: "Greenleaf Senior Hub", city: "Ann Arbor", likelyTier: "Referral", contact: "Marguerite Ostrowski", source: "Email inquiry", stage: "New inquiry", nextStep: "Send intro email and partner FAQ", inDays: 0 },
  { orgName: "Bayview Tenants' Circle", city: "Alpena", likelyTier: "Referral", contact: "Cornelius Waite", source: "Email inquiry", stage: "New inquiry", nextStep: "Reply with a partner program overview", inDays: 1 },
  { orgName: "Blue Heron Veterans Collective", city: "Bay City", likelyTier: "Referral", contact: "Imani Sutherland", source: "Referral", stage: "New inquiry", nextStep: "Call to learn what help they already offer", inDays: 1 },
  { orgName: "Cedar Swamp Township Hall", city: "Cadillac", likelyTier: "Host", contact: "Garrett Lundqvist", source: "Email inquiry", stage: "New inquiry", nextStep: "Ask about room size and computers", inDays: 3 },
  { orgName: "Pinecrest Valley Family Resource Center", city: "Gaylord", likelyTier: "Full-service", contact: "Rosalind Achebe", source: "Referral", stage: "Intro scheduled", nextStep: "Intro call with their director", inDays: 2 },
  { orgName: "Twin Elms Newcomer Center", city: "Lansing", likelyTier: "Full-service", contact: "Tomasz Wierzbicki", source: "Referral", stage: "Intro scheduled", nextStep: "Intro meeting on site", inDays: 4 },
  { orgName: "Copperline Coworking Commons", city: "Houghton", likelyTier: "Host", contact: "Signe Halvorsen", source: "Email inquiry", stage: "Intro scheduled", nextStep: "Video intro with the owner", inDays: 6 },
  { orgName: "Northbound Job Seekers Club", city: "Petoskey", likelyTier: "Full-service", contact: "Ezekiel Marchetti", source: "Event", stage: "Onboarding", nextStep: "Collect the signed partner agreement", inDays: 5 },
  { orgName: "Stillwater Recovery Community", city: "Port Huron", likelyTier: "Referral", contact: "Felicity Odum", source: "Referral", stage: "Onboarding", nextStep: "Add their staff to the contact list", inDays: 2 },
  { orgName: "Foundry Row Workers' Hall", city: "Muskegon", likelyTier: "Host", contact: "Dominic Rasmussen", source: "Referral", stage: "Onboarding", nextStep: "Confirm event space for spring clinics", inDays: 8 },
  { orgName: "Riverside Adult Learning Center", city: "Kalamazoo", likelyTier: "Referral", contact: "Priscilla Nakamura-Holt", source: "Referral", stage: "Training", nextStep: "Check progress on partner orientation", inDays: 7 },
  { orgName: "Westgate Mutual Aid Collective", city: "Detroit", likelyTier: "Full-service", contact: "Kwame Adeyemi-Clark", source: "Event", stage: "Training", nextStep: "Schedule the appeals training session", inDays: 10 },
  { orgName: "Prairie Wind Library Branch", city: "Holland", likelyTier: "Host", contact: "Annika Vermeulen", source: "Event", stage: "Training", nextStep: "Follow up on the host checklist", inDays: 12 },
  { orgName: "Puerta Verde Latino Outreach", city: "Pontiac", likelyTier: "Full-service", contact: "Esperanza Villalobos", source: "Event", stage: "Active", nextStep: "First 30-day check-in", inDays: 14 },
  { orgName: "Hollow Oak Township Library", city: "Oscoda", likelyTier: "Host", contact: "Wallace Pendergrass", source: "Event", stage: "Active", nextStep: "Plan their first pop-up clinic", inDays: 21 },
]

// Days since each prospect's most recent stage move (or first inquiry, for New inquiry). Earlier
// moves are spaced two weeks apart before it. Kept apart from SEEDS so the phone draws don't change.
const LAST_MOVE_DAYS_AGO: Record<string, number> = {
  "Greenleaf Senior Hub": 0,
  "Bayview Tenants' Circle": 3,
  "Blue Heron Veterans Collective": 8,
  "Cedar Swamp Township Hall": 12,
  "Pinecrest Valley Family Resource Center": 2,
  "Twin Elms Newcomer Center": 1,
  "Copperline Coworking Commons": 16,
  "Northbound Job Seekers Club": 4,
  "Stillwater Recovery Community": 5,
  "Foundry Row Workers' Hall": 20,
  "Riverside Adult Learning Center": 25,
  "Westgate Mutual Aid Collective": 11,
  "Prairie Wind Library Branch": 5,
  "Puerta Verde Latino Outreach": 9,
  "Hollow Oak Township Library": 3,
}

function historyFor(stage: PipelineStage, lastMoveDaysAgo: number, owner: string): StageMove[] {
  const upTo = PIPELINE_STAGES.indexOf(stage)
  return PIPELINE_STAGES.slice(0, upTo + 1).map((s, i) => ({
    stage: s,
    at: daysAgo(lastMoveDaysAgo + (upTo - i) * 14, 10 + i, 15).toISOString(),
    by: owner,
  }))
}

const slug = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

function build(): Prospect[] {
  const rng = mulberry32(8802)
  const usedPhones = new Set(contacts.map((c) => c.phone))
  return SEEDS.map((s, i) => {
    const { region, areaCode } = CITIES[s.city]
    let phone: string
    do phone = `(${areaCode}) 555-01${String(int(rng, 0, 99)).padStart(2, "0")}`
    while (usedPhones.has(phone))
    usedPhones.add(phone)
    const [first, ...rest] = s.contact.toLowerCase().split(" ")
    return {
      id: `pp-${String(i + 1).padStart(3, "0")}`,
      orgName: s.orgName,
      city: s.city,
      region,
      likelyTier: s.likelyTier,
      contact: {
        name: s.contact,
        email: `${first}.${rest.join("-")}@${slug(s.orgName).split("-").slice(0, 3).join("-")}.example.org`,
        phone,
      },
      source: s.source,
      stage: s.stage,
      nextStep: s.nextStep,
      nextStepDate: daysFromToday(s.inDays),
      owner: PRS_BY_REGION[region],
      history: historyFor(s.stage, LAST_MOVE_DAYS_AGO[s.orgName], PRS_BY_REGION[region]),
    }
  })
}

export const prospects: Prospect[] = build()
