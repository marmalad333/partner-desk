import type { Partner, PartnerLocation } from "@/data"
import { REGION_NEIGHBORS } from "@/data/regions"
import { milesBetween } from "@/lib/geo"

export interface HostCandidate {
  partner: Partner
  location: PartnerLocation
  miles: number
  sameRegion: boolean
  /** Languages besides English that the host shares with the requesting partner. */
  sharedLanguages: string[]
}

/**
 * Host-tier partners with event space or computers, in the requester's region or a neighboring
 * one, nearest first.
 */
export function findHosts(
  requester: Partner,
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
        (p.services.hasEventSpace || p.services.hasComputers) &&
        regions.has(p.region),
    )
    .flatMap((p) => {
      const location = locationFor(p.id)
      if (!location) return []
      return [
        {
          partner: p,
          location,
          miles: milesBetween(origin, location),
          sameRegion: p.region === requester.region,
          sharedLanguages: p.services.languages.filter((l) => wanted.has(l)),
        },
      ]
    })
    .sort((a, b) => a.miles - b.miles)
}

export const formatMiles = (m: number) => `${m < 10 ? m.toFixed(1) : Math.round(m)} mi`
