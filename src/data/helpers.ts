import { CHECK_IN_CADENCE_DAYS } from "../config/cadence.ts"
import { calendarDaysBetween } from "./dates.ts"
import { requests } from "./requests.ts"
import type { Partner, PartnerRequest } from "./types.ts"

/** Calendar days since the partner was last contacted. */
export function daysSinceContact(partner: Partner, now: Date = new Date()): number {
  return calendarDaysBetween(new Date(partner.lastContactAt), now)
}

/** True when the last contact is older than the tier's check-in cadence. */
export function isOverdue(partner: Partner, now: Date = new Date()): boolean {
  return daysSinceContact(partner, now) > CHECK_IN_CADENCE_DAYS[partner.tier]
}

/** Days past the tier's check-in cadence; 0 when not overdue. */
export function daysOverdue(partner: Partner, now: Date = new Date()): number {
  return Math.max(0, daysSinceContact(partner, now) - CHECK_IN_CADENCE_DAYS[partner.tier])
}

/** Requests for a partner that aren't Closed. */
export function openRequestCount(
  partnerId: string,
  allRequests: readonly PartnerRequest[] = requests,
): number {
  return allRequests.filter((r) => r.partnerId === partnerId && r.status !== "Closed").length
}
