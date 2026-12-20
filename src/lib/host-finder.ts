import type { Partner, PartnerLocation } from "@/data"
import { REGION_NEIGHBORS } from "@/data/regions"
import { milesBetween } from "@/lib/geo"

export interface HostCandidate {
  partner: Partner
  location: PartnerLocation
  miles: number
  sameRegion: boolean
  /** About how many people their event space holds. */
  capacity: number
  /** Holds the expected attendance. */
  fits: boolean
  /** Languages besides English that the host shares with the requesting partner. */
  sharedLanguages: string[]
}

/**
 * Host-tier partners with event space (computers alone don't qualify) in the requester's region
 * or a neighboring one. Hosts that fit the expected attendance come first, then ones that are
 * too small; nearest first within each.
 */
export function findHosts(
  requester: Partner,
  attendance: number,
  partners: readonly Partner[],
  locationFor: (id: string) => PartnerLocation | undefined,
): HostCandidate[] {
  const origin = locationFor(requester.id)
  if (!origin) return []
  const regions = new Set([requester.region, ...REGION_NEIGHBORS[requester.region]])
  const wanted = new Set(requester.services.languages.filter((l) => l !== "English"))

  return partners
    .filter(
      (p) =>
        p.id !== requester.id &&
        p.tier === "Host" &&
        p.services.hasEventSpace &&
        p.services.capacity !== undefined &&
        regions.has(p.region),
    )
    .flatMap((p) => {
      const location = locationFor(p.id)
      if (!location) return []
      const capacity = p.services.capacity!
      return [
        {
          partner: p,
          location,
          miles: milesBetween(origin, location),
          sameRegion: p.region === requester.region,
          capacity,
          fits: capacity >= attendance,
          sharedLanguages: p.services.languages.filter((l) => wanted.has(l)),
        },
      ]
    })
    .sort((a, b) => Number(b.fits) - Number(a.fits) || a.miles - b.miles)
}

export const formatMiles = (m: number) => `${m < 10 ? m.toFixed(1) : Math.round(m)} mi`

/** One short line on why a host is listed: "Fits 220 · Spanish-speaking staff" or "Too small: holds about 60 of 150". */
export function fitReason(c: HostCandidate, attendance: number): string {
  const parts = [c.fits ? `Fits ${c.capacity}` : `Too small: holds about ${c.capacity} of ${attendance}`]
  if (c.sharedLanguages.length) parts.push(`${c.sharedLanguages.join(" and ")}-speaking staff`)
  return parts.join(" · ")
}
