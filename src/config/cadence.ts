import type { Tier } from "../data/types.ts"

/** How often PRS staff should check in with a partner, in days, by tier. */
export const CHECK_IN_CADENCE_DAYS: Record<Tier, number> = {
  "Full-service": 30,
  Referral: 90,
  Host: 180,
}
