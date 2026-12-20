import { int, mulberry32, pick } from "../lib/random.ts"
import { partners } from "./partners.ts"
import type { PartnerLocation } from "./types.ts"

// Approximate city centers. Cities are real places used only for geography;
// street addresses are invented.
export const CITY_COORDS: Record<string, [lat: number, lng: number]> = {
  Marquette: [46.5436, -87.3954],
  "Sault Ste. Marie": [46.4953, -84.3453],
  Escanaba: [45.7453, -87.0646],
  Houghton: [47.1211, -88.5694],
  Ironwood: [46.4547, -90.171],
  "Traverse City": [44.7631, -85.6206],
  Petoskey: [45.3736, -84.9553],
  Cadillac: [44.2519, -85.4012],
  Alpena: [45.0617, -83.4327],
  Gaylord: [45.0275, -84.6748],
  Oscoda: [44.42, -83.3305],
  "Grand Rapids": [42.9634, -85.6681],
  Holland: [42.7875, -86.1089],
  Muskegon: [43.2342, -86.2484],
  Saginaw: [43.4195, -83.9508],
  Midland: [43.6156, -84.2472],
  "Bay City": [43.5945, -83.8889],
  "Mount Pleasant": [43.5978, -84.7675],
  Flint: [43.0125, -83.6875],
  "Port Huron": [42.9709, -82.4249],
  Lapeer: [43.0514, -83.3188],
  Lansing: [42.7325, -84.5555],
  Kalamazoo: [42.2917, -85.5872],
  "Battle Creek": [42.3212, -85.1797],
  "Benton Harbor": [42.1167, -86.4542],
  "Ann Arbor": [42.2808, -83.743],
  Ypsilanti: [42.2411, -83.613],
  Jackson: [42.2459, -84.4013],
  Monroe: [41.9164, -83.3977],
  Adrian: [41.8975, -84.0372],
  Detroit: [42.3314, -83.0458],
  Dearborn: [42.3223, -83.1763],
  Hamtramck: [42.3928, -83.0496],
  Pontiac: [42.6389, -83.291],
  Southfield: [42.4734, -83.2219],
  Warren: [42.5145, -83.0147],
  "Sterling Heights": [42.5803, -83.0302],
  "Madison Heights": [42.4859, -83.1052],
}

const STREET_NAMES = [
  "Tamarack", "Juniper", "Foundry", "Wrenfield", "Ledgerwood", "Copper Kettle", "Bramblewood",
  "Saltbox", "Thistle", "Cobbler", "Larchmere", "Driftwood", "Millrace", "Quillfeather", "Harrowgate",
  "Sumac", "Gristmill", "Hazelnut", "Brickyard", "Lanternlight",
]
const SUFFIXES = ["St", "Ave", "Rd", "Blvd", "Ln", "Dr", "Way"]

/** Random offset of up to about 1.5 km, so pins in the same city don't stack. */
const jitter = (rng: () => number, max: number) => (rng() * 2 - 1) * max
const round5 = (n: number) => Math.round(n * 1e5) / 1e5

function build(): PartnerLocation[] {
  const rng = mulberry32(7310)
  return partners.map((p) => {
    const center = CITY_COORDS[p.city]
    if (!center) throw new Error(`No coordinates for ${p.city}`)
    return {
      partnerId: p.id,
      street: `${int(rng, 100, 4899)} ${pick(rng, STREET_NAMES)} ${pick(rng, SUFFIXES)}`,
      city: p.city,
      state: "MI",
      lat: round5(center[0] + jitter(rng, 0.012)),
      lng: round5(center[1] + jitter(rng, 0.016)),
    }
  })
}

export const partnerLocations: PartnerLocation[] = build()
