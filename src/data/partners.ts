import { CHECK_IN_CADENCE_DAYS } from "../config/cadence.ts"
import { chance, int, mulberry32, pick, shuffle, weighted } from "../lib/random.ts"
import { daysAgo } from "./dates.ts"
import type { ContactMethod, Partner, Region, Tier, TrainingStatus } from "./types.ts"

// All organizations, people, and contact details below are fictional.
// Cities are real Michigan places, used only for geography.

export const CITIES: Record<string, { region: Region; areaCode: string }> = {
  Marquette: { region: 1, areaCode: "906" },
  "Sault Ste. Marie": { region: 1, areaCode: "906" },
  Escanaba: { region: 1, areaCode: "906" },
  Houghton: { region: 1, areaCode: "906" },
  Ironwood: { region: 1, areaCode: "906" },
  "Traverse City": { region: 2, areaCode: "231" },
  Petoskey: { region: 2, areaCode: "231" },
  Cadillac: { region: 2, areaCode: "231" },
  Alpena: { region: 3, areaCode: "989" },
  Gaylord: { region: 3, areaCode: "989" },
  Oscoda: { region: 3, areaCode: "989" },
  "Grand Rapids": { region: 4, areaCode: "616" },
  Holland: { region: 4, areaCode: "616" },
  Muskegon: { region: 4, areaCode: "231" },
  Saginaw: { region: 5, areaCode: "989" },
  Midland: { region: 5, areaCode: "989" },
  "Bay City": { region: 5, areaCode: "989" },
  "Mount Pleasant": { region: 5, areaCode: "989" },
  Flint: { region: 6, areaCode: "810" },
  "Port Huron": { region: 6, areaCode: "810" },
  Lapeer: { region: 6, areaCode: "810" },
  Lansing: { region: 7, areaCode: "517" },
  Kalamazoo: { region: 8, areaCode: "269" },
  "Battle Creek": { region: 8, areaCode: "269" },
  "Benton Harbor": { region: 8, areaCode: "269" },
  "Ann Arbor": { region: 9, areaCode: "734" },
  Ypsilanti: { region: 9, areaCode: "734" },
  Jackson: { region: 9, areaCode: "517" },
  Monroe: { region: 9, areaCode: "734" },
  Adrian: { region: 9, areaCode: "517" },
  Detroit: { region: 10, areaCode: "313" },
  Dearborn: { region: 10, areaCode: "313" },
  Hamtramck: { region: 10, areaCode: "313" },
  Pontiac: { region: 10, areaCode: "248" },
  Southfield: { region: 10, areaCode: "248" },
  Warren: { region: 10, areaCode: "586" },
  "Sterling Heights": { region: 10, areaCode: "586" },
  "Madison Heights": { region: 10, areaCode: "248" },
}

type City = keyof typeof CITIES
type HostOffer = "space" | "computers" | "both"

interface Seed {
  name: string
  tier: Tier
  city: City
  /** Languages besides English. */
  langs?: string[]
  /** Host partners only: what they offer. */
  offers?: HostOffer
  /** Libraries and labs always have public computers. */
  computers?: boolean
  notes: string
}

const F: Tier = "Full-service"
const R: Tier = "Referral"
const H: Tier = "Host"

const SEEDS: Seed[] = [
  // Full-service (20)
  { name: "Cedar Hollow Workforce Alliance", tier: F, city: "Grand Rapids", langs: ["Spanish"], notes: "Runs a weekly claim clinic on Tuesdays." },
  { name: "Riverbend Jobs Collaborative", tier: F, city: "Flint", notes: "Two staff trained; wants a third trained by spring." },
  { name: "Northgate Neighbors Center", tier: F, city: "Detroit", langs: ["Spanish"], notes: "High walk-in volume after plant layoffs." },
  { name: "Crescent Gate Family Resource Center", tier: F, city: "Dearborn", langs: ["Arabic"], notes: "Translates notices for clients; asks for Arabic handouts." },
  { name: "Padma River Neighbors Association", tier: F, city: "Hamtramck", langs: ["Bengali", "Arabic"], notes: "Evening hours only; contact prefers text-length emails." },
  { name: "Puente Abierto Workforce Center", tier: F, city: "Detroit", langs: ["Spanish"], notes: "Serves many seasonal and agricultural workers." },
  { name: "Lakeshore Second Start", tier: F, city: "Muskegon", notes: "New director started this fall." },
  { name: "Old Mill District Career Hub", tier: F, city: "Saginaw", langs: ["Spanish"], notes: "Shares a building with a GED program." },
  { name: "Capitol Loop Job Seekers Network", tier: F, city: "Lansing", notes: "Strong volunteer base; turnover is high." },
  { name: "Kettle River Native Family Pathways", tier: F, city: "Sault Ste. Marie", langs: ["Ojibwe"], notes: "Covers a wide rural area; many clients call in." },
  { name: "Iron Range Work Partners", tier: F, city: "Marquette", notes: "Winter hours are reduced; plan visits early." },
  { name: "Lotus Path Vietnamese Mutual Aid", tier: F, city: "Grand Rapids", langs: ["Vietnamese"], notes: "Elders group asks about partial unemployment." },
  { name: "Brightwater Employment Project", tier: F, city: "Kalamazoo", langs: ["Spanish"], notes: "Wants to co-host a fraud-prevention session." },
  { name: "Harbor Arch Workforce Coalition", tier: F, city: "Benton Harbor", notes: "Only partner serving claimants in their county." },
  { name: "Tamarack Ridge Community Services", tier: F, city: "Muskegon", notes: "Seasonal tourism layoffs spike in October." },
  { name: "Huron Shore Family Center", tier: F, city: "Bay City", notes: "One trained staffer; at risk if they leave." },
  { name: "Maple & Main Career Collective", tier: F, city: "Jackson", notes: "Asked for a refresher on work search rules." },
  { name: "Larkspur Lane Work Center", tier: F, city: "Ypsilanti", langs: ["Spanish"], notes: "Partners with a local adult ed program." },
  { name: "Eastside Open Door Ministries Job Desk", tier: F, city: "Detroit", notes: "Volunteer-run; best reached Wednesday mornings." },
  { name: "Clearwater Refugee Welcome Center", tier: F, city: "Lansing", langs: ["Arabic", "Burmese", "Swahili"], notes: "Many clients new to the U.S. job market." },

  // Referral (35)
  { name: "Birchwood Branch Library", tier: R, city: "Warren", computers: true, notes: "Reference desk refers claimants weekly." },
  { name: "Fernhill Community Library", tier: R, city: "Holland", computers: true, langs: ["Spanish"], notes: "Keeps printed claim guides at the front desk." },
  { name: "St. Brendan's Pantry & Outreach", tier: R, city: "Bay City", notes: "Food pantry clients often ask about claims." },
  { name: "Brambleway Fellowship Helping Hands", tier: R, city: "Pontiac", notes: "Monthly community dinner; open to a table." },
  { name: "Two Rivers Neighborhood House", tier: R, city: "Port Huron", notes: "Refers most clients to Riverbend." },
  { name: "Pine Hollow Township Library", tier: R, city: "Gaylord", computers: true, notes: "Small staff; one part-time librarian." },
  { name: "Hollis Creek Community Center", tier: R, city: "Midland", notes: "Asked for a poster for the lobby." },
  { name: "Crescent Moon Community Outreach", tier: R, city: "Hamtramck", langs: ["Arabic", "Bengali"], notes: "Friday gatherings reach many families." },
  { name: "Lantern House Library", tier: R, city: "Petoskey", computers: true, notes: "Patrons need help resetting account logins." },
  { name: "Ironwood Hills Family Resource Room", tier: R, city: "Ironwood", notes: "Shares staff with the school district." },
  { name: "Northern Fires Native Wellness Circle", tier: R, city: "Mount Pleasant", langs: ["Ojibwe"], notes: "Prefers in-person visits over email." },
  { name: "Copper Bay Community Library", tier: R, city: "Houghton", computers: true, notes: "Students staff the desk in summer." },
  { name: "Eastgate Seniors & Families Center", tier: R, city: "Flint", notes: "Older clients ask about phone-only options." },
  { name: "Casa Girasol Community Hub", tier: R, city: "Lansing", langs: ["Spanish"], notes: "Wants Spanish fact sheets on work search." },
  { name: "Sycamore Street Church Community Table", tier: R, city: "Kalamazoo", notes: "Volunteer coordinator changes each year." },
  { name: "Shoreline Rise Community Center", tier: R, city: "Muskegon", notes: "Hosts a monthly resource fair." },
  { name: "Oak Hollow Library Branch", tier: R, city: "Southfield", computers: true, notes: "Busy computer lab; long waits after 3 p.m." },
  { name: "Hope Commons Family Network", tier: R, city: "Battle Creek", langs: ["Spanish"], notes: "Interested in moving up to Full-service." },
  { name: "Cherry Lane Neighbors Network", tier: R, city: "Traverse City", notes: "Mostly seasonal hospitality workers." },
  { name: "Paj Ntaub Family Circle", tier: R, city: "Warren", langs: ["Hmong"], notes: "Asks for interpreter guidance." },
  { name: "Meadowlark Branch Library", tier: R, city: "Grand Rapids", computers: true, langs: ["Spanish"], notes: "Branch manager is a strong advocate." },
  { name: "Date Palm Family Services", tier: R, city: "Dearborn", langs: ["Arabic"], notes: "Refers complex cases to Crescent Gate." },
  { name: "Union Hall Neighbors Coalition", tier: R, city: "Saginaw", langs: ["Spanish"], notes: "Close ties to local trade unions." },
  { name: "Kestrel Park Community Center", tier: R, city: "Kalamazoo", langs: ["Spanish"], notes: "Youth programs; parents ask about claims." },
  { name: "Riverwalk Interfaith Network", tier: R, city: "Ann Arbor", notes: "Coordinates across six congregations." },
  { name: "Snowbelt Neighbors Resource Center", tier: R, city: "Escanaba", notes: "Phone is the main channel; internet is spotty." },
  { name: "Birch Bark Native Family Services", tier: R, city: "Cadillac", langs: ["Ojibwe"], notes: "Wants materials that feel less bureaucratic." },
  { name: "Harmony Asian American Family Center", tier: R, city: "Madison Heights", langs: ["Vietnamese"], notes: "Many nail salon workers among clients." },
  { name: "Westside Welcome Table", tier: R, city: "Detroit", langs: ["Spanish"], notes: "Saturday hours; staff are all volunteers." },
  { name: "Pathfinder Veterans & Families", tier: R, city: "Jackson", notes: "Clients often have military separation questions." },
  { name: "Ridgeview Christian Outreach", tier: R, city: "Holland", langs: ["Spanish"], notes: "Prefers forum posts over email." },
  { name: "Fennel Hill Lutheran Community Desk", tier: R, city: "Lapeer", notes: "Desk is open two afternoons a week." },
  { name: "Clover Hill Library", tier: R, city: "Adrian", computers: true, langs: ["Spanish"], notes: "Requested a staff lunch-and-learn." },
  { name: "Olive Branch Family Outreach", tier: R, city: "Sterling Heights", langs: ["Arabic", "Neo-Aramaic"], notes: "Serves many Chaldean families." },
  { name: "Cedar Tree Arab American Family Desk", tier: R, city: "Dearborn", langs: ["Arabic"], notes: "Asked whether forms come in Arabic." },

  // Host (25)
  { name: "Quarry Pond Area Chamber of Commerce", tier: H, city: "Cadillac", offers: "space", notes: "Board room free on weekday evenings." },
  { name: "Lakeview Business Association", tier: H, city: "Mount Pleasant", offers: "space", notes: "Can host up to 40 people." },
  { name: "Old Town Merchants & Chamber", tier: H, city: "Lansing", offers: "space", notes: "Offered space for a spring job fair." },
  { name: "Cobblestone District Chamber", tier: H, city: "Jackson", offers: "space", notes: "Needs two weeks' notice to book." },
  { name: "Northwoods Commerce Council", tier: H, city: "Gaylord", offers: "space", notes: "Hosted a layoff info session last year." },
  { name: "Ridgeline Small Business Chamber", tier: H, city: "Port Huron", offers: "space", notes: "Projector available; bring your own laptop." },
  { name: "Hawthorne Branch Library", tier: H, city: "Detroit", offers: "both", langs: ["Spanish"], notes: "Twelve public computers; meeting room for 25." },
  { name: "Fieldstone Library & Learning Lab", tier: H, city: "Kalamazoo", offers: "both", notes: "Lab can be reserved for claim workshops." },
  { name: "Bayside Commons Event Hall", tier: H, city: "Bay City", offers: "space", notes: "Large hall; parking is limited." },
  { name: "Hollyhock Lane Parish Hall", tier: H, city: "Monroe", offers: "space", notes: "Hall free except Sunday mornings." },
  { name: "First Light Community Church Hall", tier: H, city: "Saginaw", offers: "space", langs: ["Spanish"], notes: "Has a kitchen; good for longer events." },
  { name: "Ironworks Makerspace & Computer Lab", tier: H, city: "Warren", offers: "computers", notes: "Eight laptops; staff can help with uploads." },
  { name: "Summit Street Rec Center", tier: H, city: "Battle Creek", offers: "both", notes: "Gym and a small computer room." },
  { name: "Driftwood Community Library", tier: H, city: "Oscoda", offers: "computers", notes: "Only public computers for miles." },
  { name: "Lakeland Grange Hall", tier: H, city: "Lapeer", offers: "space", notes: "Rural hall; no Wi-Fi." },
  { name: "Kingfisher Community Room", tier: H, city: "Grand Rapids", offers: "space", langs: ["Spanish"], notes: "Accessible entrance on the north side." },
  { name: "Copperline Tech Lab", tier: H, city: "Houghton", offers: "computers", notes: "Open lab hours on weekends." },
  { name: "Northern Pines Fairgrounds Hall", tier: H, city: "Escanaba", offers: "space", notes: "Seasonal; closed in deep winter." },
  { name: "Tri-Corner Library Annex", tier: H, city: "Adrian", offers: "both", notes: "Annex has six computers and a small room." },
  { name: "Union Station Arts & Event Space", tier: H, city: "Flint", offers: "space", notes: "Free for nonprofit events on weekdays." },
  { name: "Dunewood Library", tier: H, city: "Muskegon", offers: "computers", notes: "Staff will flag claimants needing help." },
  { name: "Wrenfield Senior Center Hall", tier: H, city: "Midland", offers: "space", notes: "Daytime only; good for older claimants." },
  { name: "Beacon Hill Community Computer Center", tier: H, city: "Pontiac", offers: "computers", notes: "Twenty workstations; printing available." },
  { name: "Marigold Street Community Hall", tier: H, city: "Hamtramck", offers: "space", langs: ["Bengali", "Arabic"], notes: "Popular for evening community meetings." },
  { name: "Hilltop Lodge Community Room", tier: H, city: "Petoskey", offers: "space", notes: "Volunteer caretaker handles bookings." },
]

const FIRST_NAMES = [
  "Alicia", "Marcus", "Priya", "Dana", "Jamal", "Rosa", "Kevin", "Leila", "Tom", "Mei",
  "Andre", "Hannah", "Omar", "Grace", "Luis", "Nadia", "Ben", "Tanya", "Samir", "Erin",
  "Darnell", "Yusuf", "Carmen", "Joel", "Farah", "Wes", "Linh", "Bridget", "Hector", "Joy",
  "Rashida", "Pete", "Ana", "Kofi", "Megan", "Tariq", "Lena", "Victor", "Shonda", "Raj",
]
const LAST_NAMES = [
  "Alvarez", "Brooks", "Chowdhury", "Dawson", "Ellison", "Farouk", "Garza", "Hollis",
  "Ibrahim", "Jensen", "Kowalski", "Lindqvist", "Mendoza", "Nguyen", "Okafor", "Pratt",
  "Quinlan", "Rahman", "Santos", "Thibodeau", "Underwood", "Vance", "Whitfield", "Yang",
  "Zielinski", "Haddad", "Moreau", "Tran", "Begay", "Kaminski",
]

// Overdue partners are chosen on purpose, not left to chance: days past cadence, by tier.
const OVERDUE_DAYS: Record<Tier, number[]> = {
  "Full-service": [5, 45, 120, 210],
  Referral: [3, 10, 25, 60, 90, 150],
  Host: [7, 20, 40, 75, 130],
}

const TRAINING_WEIGHTS: Record<Tier, [TrainingStatus, number][]> = {
  "Full-service": [["Complete", 0.8], ["In progress", 0.2]],
  Referral: [["Complete", 0.45], ["In progress", 0.4], ["Not started", 0.15]],
  Host: [["Not started", 0.55], ["In progress", 0.35], ["Complete", 0.1]],
}

const METHOD_WEIGHTS: Record<Tier, [ContactMethod, number][]> = {
  "Full-service": [["call", 0.35], ["in person", 0.3], ["email", 0.25], ["forum", 0.1]],
  Referral: [["email", 0.4], ["call", 0.3], ["forum", 0.2], ["in person", 0.1]],
  Host: [["email", 0.6], ["call", 0.25], ["in person", 0.1], ["forum", 0.05]],
}

const CLAIMANT_RANGE: Record<Tier, [number, number]> = {
  "Full-service": [25, 120],
  Referral: [6, 40],
  Host: [0, 15],
}

const slug = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

function build(): Partner[] {
  const rng = mulberry32(20261218)

  // Decide which partners in each tier are overdue, and by how much.
  const overdueById = new Map<number, number>()
  for (const tier of Object.keys(OVERDUE_DAYS) as Tier[]) {
    const indexes = SEEDS.flatMap((s, i) => (s.tier === tier ? [i] : []))
    shuffle(rng, indexes)
      .slice(0, OVERDUE_DAYS[tier].length)
      .forEach((idx, n) => overdueById.set(idx, OVERDUE_DAYS[tier][n]))
  }

  const phoneSuffixes = shuffle(rng, Array.from({ length: 100 }, (_, i) => String(i).padStart(2, "0")))

  return SEEDS.map((s, i) => {
    const { region, areaCode } = CITIES[s.city]
    const first = pick(rng, FIRST_NAMES)
    const last = pick(rng, LAST_NAMES)
    const orgSlug = slug(s.name).split("-").slice(0, 3).join("-")

    let hasEventSpace: boolean
    let hasComputers: boolean
    if (s.tier === "Host") {
      hasEventSpace = s.offers !== "computers"
      hasComputers = s.offers !== "space"
    } else if (s.tier === "Full-service") {
      hasComputers = true
      hasEventSpace = chance(rng, 0.5)
    } else {
      hasComputers = s.computers ?? chance(rng, 0.35)
      hasEventSpace = chance(rng, 0.35)
    }

    const cadence = CHECK_IN_CADENCE_DAYS[s.tier]
    const overdue = overdueById.get(i)
    const daysSince = overdue !== undefined ? cadence + overdue : int(rng, 0, cadence - 3)
    const [minC, maxC] = CLAIMANT_RANGE[s.tier]

    return {
      id: `p-${String(i + 1).padStart(3, "0")}`,
      name: s.name,
      tier: s.tier,
      region,
      city: s.city,
      contact: {
        name: `${first} ${last}`,
        email: `${first}.${last}@${orgSlug}.example.org`.toLowerCase(),
        phone: `(${areaCode}) 555-01${phoneSuffixes[i]}`,
      },
      services: {
        hasEventSpace,
        hasComputers,
        languages: ["English", ...(s.langs ?? [])],
      },
      trainingStatus: weighted(rng, TRAINING_WEIGHTS[s.tier]),
      lastContactAt: daysAgo(daysSince, int(rng, 9, 16)).toISOString(),
      lastContactMethod: weighted(rng, METHOD_WEIGHTS[s.tier]),
      claimantsServedPerMonth: int(rng, minC, maxC),
      notes: s.notes,
    }
  })
}

// About how many people each Host partner's event space holds. Kept apart from SEEDS so the
// random draws above don't change. Every Host with event space has one.
const HOST_CAPACITY: Record<string, number> = {
  "Quarry Pond Area Chamber of Commerce": 40,
  "Lakeview Business Association": 90,
  "Old Town Merchants & Chamber": 60,
  "Cobblestone District Chamber": 75,
  "Northwoods Commerce Council": 50,
  "Ridgeline Small Business Chamber": 45,
  "Hawthorne Branch Library": 60,
  "Fieldstone Library & Learning Lab": 40,
  "Bayside Commons Event Hall": 250,
  "Hollyhock Lane Parish Hall": 120,
  "First Light Community Church Hall": 150,
  "Summit Street Rec Center": 200,
  "Lakeland Grange Hall": 100,
  "Kingfisher Community Room": 30,
  "Northern Pines Fairgrounds Hall": 400,
  "Tri-Corner Library Annex": 35,
  "Union Station Arts & Event Space": 220,
  "Wrenfield Senior Center Hall": 80,
  "Marigold Street Community Hall": 180,
  "Hilltop Lodge Community Room": 70,
}

function withCapacity(list: Partner[]): Partner[] {
  for (const p of list) {
    const capacity = HOST_CAPACITY[p.name]
    const needsOne = p.tier === "Host" && p.services.hasEventSpace
    if (needsOne !== (capacity !== undefined)) throw new Error(`Capacity mismatch: ${p.name}`)
    if (capacity !== undefined) p.services.capacity = capacity
  }
  return list
}

export const partners: Partner[] = withCapacity(build())
