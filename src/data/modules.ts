import type { TrainingModule } from "./types.ts"

// Fictional training catalog. Topics describe a generic unemployment process, not any real agency's rules.
export const trainingModules: TrainingModule[] = [
  {
    id: "m-01",
    title: "Partner orientation",
    tiers: ["Full-service", "Referral", "Host"],
    minutes: 30,
    topics: ["What partners do and don't do", "How to reach your PRS", "Protecting claimant privacy"],
  },
  {
    id: "m-02",
    title: "Filing a claim, step by step",
    tiers: ["Full-service", "Referral"],
    minutes: 60,
    topics: ["Creating an account", "Documents to gather first", "Common filing mistakes"],
  },
  {
    id: "m-03",
    title: "Base period and benefit amount",
    tiers: ["Full-service", "Referral"],
    minutes: 45,
    topics: ["What a base period is", "Reading the monetary letter", "When wages seem missing"],
  },
  {
    id: "m-04",
    title: "Work search and weekly certification",
    tiers: ["Full-service", "Referral"],
    minutes: 40,
    topics: ["What counts as a work search activity", "Registering for work", "Certifying each week"],
  },
  {
    id: "m-05",
    title: "Denials, appeals, and overpayments",
    tiers: ["Full-service"],
    minutes: 75,
    topics: ["Why claims get denied", "Appeal deadlines", "Overpayment letters and waivers"],
  },
  {
    id: "m-06",
    title: "Identity verification help",
    tiers: ["Full-service"],
    minutes: 50,
    topics: ["Verification options", "Helping without handling documents", "When to escalate"],
  },
  {
    id: "m-07",
    title: "Referring claimants well",
    tiers: ["Referral", "Host"],
    minutes: 25,
    topics: ["Spotting who needs one-on-one help", "Warm handoffs to Full-service partners", "Spotting scams"],
  },
  {
    id: "m-08",
    title: "Hosting a pop-up claim clinic",
    tiers: ["Host", "Full-service"],
    minutes: 35,
    topics: ["Room and computer setup", "Accessibility checklist", "Day-of roles and sign-in"],
  },
]

export const moduleById = new Map(trainingModules.map((m) => [m.id, m]))
