import type { TrainingModule } from "./types.ts"

// Fictional training catalog. Topics describe a generic unemployment process, not any real agency's rules.
export const trainingModules: TrainingModule[] = [
  {
    id: "m-01",
    title: "Partner orientation",
    tiers: ["Full-service", "Referral", "Host"],
    minutes: 30,
    topics: ["What partners do and don't do", "How to reach your PRS", "Protecting claimant privacy"],
    answers: ["what partners do", "privacy", "who can help me", "agency contact"],
  },
  {
    id: "m-02",
    title: "Filing a claim, step by step",
    tiers: ["Full-service", "Referral"],
    minutes: 60,
    topics: ["Creating an account", "Documents to gather first", "Common filing mistakes"],
    answers: ["start a new claim", "documents", "bring", "upload", "account", "submit papers", "file types", "pending", "claimant id", "without an email", "letters by mail", "how long until i get paid"],
  },
  {
    id: "m-03",
    title: "Base period and benefit amount",
    tiers: ["Full-service", "Referral"],
    minutes: 45,
    topics: ["What a base period is", "Reading the monetary letter", "When wages seem missing"],
    answers: ["base period", "wages", "quarters", "benefit amount", "how much"],
  },
  {
    id: "m-04",
    title: "Work search and weekly certification",
    tiers: ["Full-service", "Referral"],
    minutes: 40,
    topics: ["What counts as a work search activity", "Registering for work", "Certifying each week"],
    answers: ["work search", "register for work", "job contacts", "weekly certification", "report earnings", "gross or net", "part-time", "hours were cut", "start working"],
  },
  {
    id: "m-05",
    title: "Denials, appeals, and overpayments",
    tiers: ["Full-service"],
    minutes: 75,
    topics: ["Why claims get denied", "Appeal deadlines", "Overpayment letters and waivers"],
    answers: ["denied", "appeal", "hearing", "quit", "fired", "laid off", "overpaid", "overpayment"],
  },
  {
    id: "m-06",
    title: "Identity verification help",
    tiers: ["Full-service"],
    minutes: 50,
    topics: ["Verification options", "Helping without handling documents", "When to escalate"],
    answers: ["verify", "identity", "verification", "expired"],
  },
  {
    id: "m-07",
    title: "Referring claimants well",
    tiers: ["Referral", "Host"],
    minutes: 25,
    topics: ["Spotting who needs one-on-one help", "Warm handoffs to Full-service partners", "Spotting scams"],
    answers: ["scam", "fraud", "where can i get help", "refer"],
  },
  {
    id: "m-08",
    title: "Hosting a pop-up claim clinic",
    tiers: ["Host", "Full-service"],
    minutes: 35,
    topics: ["Room and computer setup", "Accessibility checklist", "Day-of roles and sign-in"],
    answers: ["use a computer", "clinic", "event"],
  },
]

export const moduleById = new Map(trainingModules.map((m) => [m.id, m]))
