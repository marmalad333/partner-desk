import { int, mulberry32, pick, weighted } from "../lib/random.ts"
import { partners } from "./partners.ts"
import type { Contact, Partner, PreferredMethod, Tier } from "./types.ts"

// All people below are fictional. The primary contact is each partner's existing contact,
// copied exactly, so Partner.contact and contacts never disagree.

const FIRST = [
  "Alma", "Bernard", "Celeste", "Desmond", "Esther", "Felix", "Gloria", "Hamid", "Ines", "Jasper",
  "Keisha", "Leon", "Marisol", "Nate", "Odette", "Paulo", "Renata", "Silas", "Thuy", "Uriel",
  "Vera", "Wendell", "Ximena", "Yolanda", "Zeke", "Amara", "Bao", "Cyrus", "Delia", "Emeka",
]
const LAST = [
  "Abernathy", "Bustamante", "Calloway", "Delacroix", "Esparza", "Fenwick", "Galloway", "Hargrove",
  "Iwasaki", "Jablonski", "Kettering", "Lachance", "Mbeki", "Northcutt", "Oyelaran", "Pellegrino",
  "Ramsdell", "Sorensen", "Tolliver", "Vasquez-Hale", "Winslow", "Yazzie", "Zamora", "Achterberg",
]

const EXTRA_COUNT: Record<Tier, [number, number][]> = {
  "Full-service": [[1, 0.2], [2, 0.45], [3, 0.35]],
  Referral: [[1, 0.35], [2, 0.45], [3, 0.2]],
  Host: [[1, 0.6], [2, 0.35], [3, 0.05]],
}

function orgKind(p: Partner) {
  if (/library|learning lab|annex/i.test(p.name)) return "library"
  if (/chamber|business|commerce|merchants|association/i.test(p.name) && p.tier === "Host") return "business"
  if (/church|parish|lutheran|fellowship/i.test(p.name)) return "faith"
  return "community"
}

const PRIMARY_ROLE: Record<ReturnType<typeof orgKind>, Record<Tier, string>> = {
  library: { "Full-service": "Branch manager", Referral: "Branch manager", Host: "Branch manager" },
  business: { "Full-service": "Executive director", Referral: "Executive director", Host: "Executive director" },
  faith: { "Full-service": "Outreach ministry lead", Referral: "Outreach ministry lead", Host: "Facilities coordinator" },
  community: { "Full-service": "Program director", Referral: "Outreach coordinator", Host: "Facilities manager" },
}

const OTHER_ROLES: Record<ReturnType<typeof orgKind>, string[]> = {
  library: ["Reference librarian", "Adult services librarian", "Computer lab coordinator"],
  business: ["Events coordinator", "Office manager", "Membership director"],
  faith: ["Volunteer coordinator", "Office administrator", "Facilities coordinator"],
  community: ["Case manager", "Volunteer coordinator", "Front desk lead", "Job coach", "Office manager"],
}

function build(): Contact[] {
  const rng = mulberry32(5150)
  const usedPhones = new Set(partners.map((p) => p.contact.phone))
  const out: Contact[] = []

  for (const p of partners) {
    const kind = orgKind(p)
    const domain = p.contact.email.split("@")[1]
    const areaCode = p.contact.phone.slice(1, 4)
    const total = weighted(rng, EXTRA_COUNT[p.tier])
    const primaryMethod: PreferredMethod =
      p.lastContactMethod === "email" ? "email" : p.lastContactMethod === "call" ? "call" : pick(rng, ["call", "email"])

    out.push({
      id: `${p.id}-c1`,
      partnerId: p.id,
      name: p.contact.name,
      role: PRIMARY_ROLE[kind][p.tier],
      email: p.contact.email,
      phone: p.contact.phone,
      preferredMethod: primaryMethod,
      primary: true,
    })

    const roles = [...OTHER_ROLES[kind]]
    const names = new Set([p.contact.name])
    for (let n = 2; n <= total; n++) {
      let name: string
      do name = `${pick(rng, FIRST)} ${pick(rng, LAST)}`
      while (names.has(name))
      names.add(name)
      const role = roles.splice(int(rng, 0, roles.length - 1), 1)[0]
      let phone: string
      do phone = `(${areaCode}) 555-01${String(int(rng, 0, 99)).padStart(2, "0")}`
      while (usedPhones.has(phone))
      usedPhones.add(phone)
      const [first, last] = name.toLowerCase().split(" ")
      out.push({
        id: `${p.id}-c${n}`,
        partnerId: p.id,
        name,
        role,
        email: `${first}.${last}@${domain}`,
        phone,
        preferredMethod: weighted(rng, [["email", 0.5], ["call", 0.3], ["text", 0.2]] as const),
        primary: false,
      })
    }
  }
  return out
}

export const contacts: Contact[] = build()
