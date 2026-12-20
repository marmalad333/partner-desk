import { CHECK_IN_CADENCE_DAYS } from "../config/cadence.ts"
import { calendarDaysBetween } from "./dates.ts"
import { activities } from "./activity.ts"
import { contacts } from "./contacts.ts"
import { partnerLocations } from "./locations.ts"
import { requests } from "./requests.ts"
import type { Activity, Contact, Partner, PartnerLocation, PartnerRequest } from "./types.ts"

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

const byPartner = <T extends { partnerId: string }>(items: readonly T[]) => {
  const map = new Map<string, T[]>()
  for (const item of items) map.set(item.partnerId, [...(map.get(item.partnerId) ?? []), item])
  return map
}
const contactsByPartner = byPartner(contacts)
const activityByPartner = byPartner(activities)
const locationByPartner = new Map(partnerLocations.map((l) => [l.partnerId, l]))

/** All contacts for a partner, primary first. */
export function contactsFor(partnerId: string): Contact[] {
  return contactsByPartner.get(partnerId) ?? []
}

export function primaryContact(partnerId: string): Contact | undefined {
  return contactsFor(partnerId).find((c) => c.primary)
}

export function locationFor(partnerId: string): PartnerLocation | undefined {
  return locationByPartner.get(partnerId)
}

/** A partner's activity log, newest first. The first entry is its last contact. */
export function activityFor(partnerId: string): Activity[] {
  return activityByPartner.get(partnerId) ?? []
}
