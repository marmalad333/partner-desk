// Builds the messy "before" spreadsheet from the shared data in src/data.
// Every value here is derived at display time; the source data is never changed.
import { partners, requests } from "@/data"
import type { Partner, PartnerRequest, RequestStatus, Tier, TrainingStatus } from "@/data"
import { chance, int, mulberry32, pick, type Rng } from "@/lib/random"

export type RowStyle = "title" | "header" | "yellow" | "red" | "green" | "strike"

export interface Sheet {
  name: string
  /** Column widths in px, A onward. Columns past the end use the default. */
  colWidths: number[]
  rows: string[][]
  rowStyles: Record<number, RowStyle>
  /** Total rows to draw, including empty filler rows. */
  totalRows: number
}

export const COLUMN_COUNT = 14
export const DEFAULT_COL_WIDTH = 72

// Fictional PRS staff who show up in notes.
const STAFF = ["Dana", "Theo", "Lupe", "Rich"]

const TIER_LABELS: Record<Tier, string[]> = {
  "Full-service": ["Full service", "FS", "full-svc", "Full-Service", "Full service "],
  Referral: ["Referral", "ref", "Referal", "REF", "referral"],
  Host: ["Host", "host site", "H", "Host (space)", "host"],
}

const TRAINED: Record<TrainingStatus, string[]> = {
  Complete: ["Y", "done", "yes", "Y", "done 2024?"],
  "In progress": ["in prog", "partial", "1 of 2", "?"],
  "Not started": ["no", "N", "", "not yet"],
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const MONTH_WORDS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

const pad = (n: number) => String(n).padStart(2, "0")

function messyRegion(rng: Rng, region: number): string {
  return pick(rng, [String(region), `Reg ${region}`, `R${region}`, String(region), ""])
}

function messyPhone(rng: Rng, phone: string): string {
  // phone looks like "(313) 555-0142"
  const m = phone.match(/\((\d{3})\) (\d{3})-(\d{4})/)
  if (!m) return phone
  const [, area, pre, line] = m
  return pick(rng, [phone, `${area}.${pre}.${line}`, `${pre}-${line}`, `${area}-${pre}-${line}`, phone])
}

function messyLastContact(rng: Rng, iso: string): string {
  const d = new Date(iso)
  const mo = d.getMonth()
  const day = d.getDate()
  const y = d.getFullYear()
  const r = rng()
  if (r < 0.12) return ""
  if (r < 0.2) return pick(rng, ["see email", "?", "left VM", "emailed, no reply"])
  if (r < 0.28) {
    const part = day <= 10 ? "early" : day <= 20 ? "mid" : "late"
    return `called ${part}-${MONTH_WORDS[mo]}?`
  }
  return pick(rng, [
    `${mo + 1}/${day}`,
    `${pad(mo + 1)}/${pad(day)}/${y}`,
    `${y}-${pad(mo + 1)}-${pad(day)}`,
    `${MONTHS[mo]} ${day}`,
    `${mo + 1}/${day}/${String(y).slice(2)}`,
  ])
}

function messyNotes(rng: Rng, notes: string): string {
  let text = notes
  if (chance(rng, 0.3)) text = text.replace(/\.$/, "").split(/[;,]/)[0]
  if (chance(rng, 0.15)) text = text.toLowerCase()
  const staff = pick(rng, STAFF)
  const r = rng()
  if (r < 0.15) return `${text} - ask ${staff}`
  if (r < 0.25) return `per ${staff} ${int(rng, 1, 12)}/${int(rng, 1, 28)}: ${text}`
  if (r < 0.32) return `LVM x2. ${text}`
  if (r < 0.38) return `${staff} has new contact?? ${text}`
  if (r < 0.42) return `${text} (dup? see old tab)`
  if (r < 0.47) return `ask ${staff}`
  return text
}

function partnerRow(rng: Rng, p: Partner): string[] {
  return [
    p.name,
    pick(rng, TIER_LABELS[p.tier]),
    chance(rng, 0.1) ? p.city.toUpperCase() : p.city,
    messyRegion(rng, p.region),
    chance(rng, 0.1) ? p.contact.name.split(" ")[0] : p.contact.name,
    chance(rng, 0.06) ? "" : messyPhone(rng, p.contact.phone),
    chance(rng, 0.08) ? "" : p.contact.email,
    messyLastContact(rng, p.lastContactAt),
    pick(rng, TRAINED[p.trainingStatus]),
    messyNotes(rng, p.notes),
  ]
}

function buildMaster(): Sheet {
  const rng = mulberry32(7301)
  const rows: string[][] = [
    ["PARTNER LIST - MASTER (keep updated!!)"],
    ["Org", "Tier", "City", "Reg", "Contact", "Phone", "Email", "Last contact", "Trained?", "Notes"],
  ]
  for (const p of partners) rows.push(partnerRow(rng, p))

  // One partner entered twice with a slightly different name.
  const dupSource = partners[11]
  const dup = partnerRow(rng, dupSource)
  dup[0] = dupSource.name.replace(/ /, "  ").replace("Vietnamese", "Viet.")
  dup[7] = ""
  dup[9] = "added again? check"
  rows.splice(47, 0, dup)

  // Highlights with no legend. Row indexes are 0-based into `rows`.
  const rowStyles: Record<number, RowStyle> = {
    0: "title",
    1: "header",
    6: "yellow",
    19: "red",
    33: "yellow",
    58: "green",
    71: "strike",
  }
  return {
    name: "Partners MASTER",
    colWidths: [118, 62, 70, 36, 82, 76, 90, 76, 52, 110],
    rows,
    rowStyles,
    totalRows: rows.length + 20,
  }
}

function buildOld(): Sheet {
  const rng = mulberry32(1204)
  const picks = [3, 14, 22, 40, 57, 66].map((i) => partners[i])
  const rows: string[][] = [
    ["DO NOT USE - moved to MASTER 1/2024"],
    ["Name", "Type", "Contact person", "Phone #", "Last call", "Notes"],
    ...picks.map((p) => [
      p.name,
      pick(rng, ["FS", "Ref", "Host", "?"]),
      `${pick(rng, ["Gary", "Mo", "Sheila", "Tina"])} (left?)`,
      `555-01${pad(int(rng, 0, 99))}`,
      `${int(rng, 1, 12)}/${int(rng, 1, 28)}/22`,
      pick(rng, ["old contact", "", "see Dana's notes", "closed for reno", "merged w/ other site?"]),
    ]),
  ]
  return {
    name: "Partners (old - don't use)",
    colWidths: [118, 44, 90, 70, 64, 96],
    rows,
    rowStyles: { 0: "red", 1: "header" },
    totalRows: 40,
  }
}

const STATUS_WORDS: Record<RequestStatus, string[]> = {
  New: ["new", "open", "NEW", "open?"],
  "In progress": ["In progress", "working", "wip", "in prog"],
  "Waiting on agency": ["waiting", "waiting on policy", "pending", "w/ Rich"],
  Closed: ["closed", "done", "closed?", "replied"],
}

function received(rng: Rng, iso: string): string {
  const d = new Date(iso)
  const mo = d.getMonth() + 1
  const day = d.getDate()
  if (chance(rng, 0.45)) return `${mo}/${day}`
  const h = d.getHours()
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${DAYS[d.getDay()]} ${mo}/${day}/${d.getFullYear()} ${h12}:${pad(d.getMinutes())} ${h < 12 ? "AM" : "PM"}`
}

function subject(rng: Rng, r: PartnerRequest): string {
  const prefix = pick(rng, ["RE: ", "FW: ", "RE: FW: ", "", "Fwd: RE: ", "RE: RE: "])
  const body = chance(rng, 0.2) ? pick(rng, ["question", "quick q", "(no subject)", "Following up"]) : r.description
  return `${prefix}${body}`
}

function buildRequests(): Sheet {
  const rng = mulberry32(5150)
  const byId = new Map(partners.map((p) => [p.id, p]))
  const rows: string[][] = [["Received", "Subject", "Partner", "Status", "Who"]]
  for (const r of requests) {
    const p = byId.get(r.partnerId)
    const missing = rng()
    // Roughly half the rows are missing a partner or a status.
    const partner = missing < 0.28 || !p ? "" : chance(rng, 0.3) ? p.name.split(" ").slice(0, 2).join(" ") : p.name
    const status = missing >= 0.28 && missing < 0.5 ? "" : pick(rng, STATUS_WORDS[r.status])
    rows.push([
      received(rng, r.submittedAt),
      subject(rng, r),
      partner,
      status,
      chance(rng, 0.35) ? "" : pick(rng, [...STAFF, "D?", "Theo/Lupe"]),
    ])
  }
  return {
    name: "Requests from email",
    colWidths: [74, 150, 96, 60, 44],
    rows,
    rowStyles: { 0: "header", 4: "yellow" },
    totalRows: rows.length + 20,
  }
}

function buildTrainings(): Sheet {
  const rows: string[][] = [
    ["Date", "Session", "Where", "# att."],
    ["1/14", "Intro to filing (Zoom)", "online", "12"],
    ["2/3/25", "Work search refresher", partners[0].name, "8"],
    ["Feb ??", "Appeals basics", partners[8].name, ""],
    ["3/11", "Intro to filing", partners[46].name, "~15"],
    ["", "Spring forum - TBD", "", ""],
  ]
  return {
    name: "Trainings 2025",
    colWidths: [56, 130, 110, 44],
    rows,
    rowStyles: { 0: "header" },
    totalRows: 40,
  }
}

export const sheets: Sheet[] = [buildMaster(), buildOld(), buildRequests(), buildTrainings()]

export function columnLetter(index: number): string {
  let n = index + 1
  let s = ""
  while (n > 0) {
    const m = (n - 1) % 26
    s = String.fromCharCode(65 + m) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}
