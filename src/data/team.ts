import type { PrsStaff, Region } from "./types.ts"

// Fictional Partner Relationships Specialists. The agency domain is example.org on purpose.
export const prsStaff: PrsStaff[] = [
  { id: "prs-1", name: "Noemi Castellanos", firstName: "Noemi", email: "noemi.castellanos@agency.example.org" },
  { id: "prs-2", name: "Dev Ashworth", firstName: "Dev", email: "dev.ashworth@agency.example.org" },
  { id: "prs-3", name: "Ruth Okonjo", firstName: "Ruth", email: "ruth.okonjo@agency.example.org" },
  { id: "prs-4", name: "Callum Fairweather", firstName: "Callum", email: "callum.fairweather@agency.example.org" },
]

/** The PRS using Partner Desk. Used for the greeting and as "logged by" on new activity. */
export const currentUser: PrsStaff = prsStaff[0]

export const staffById = new Map(prsStaff.map((s) => [s.id, s]))

/** Which PRS looks after each region. Every region has exactly one. */
export const PRS_BY_REGION: Record<Region, string> = {
  1: "prs-2",
  2: "prs-1",
  3: "prs-1",
  4: "prs-1",
  5: "prs-2",
  6: "prs-2",
  7: "prs-3",
  8: "prs-3",
  9: "prs-3",
  10: "prs-4",
}
