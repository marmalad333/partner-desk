import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react"
import {
  activities as baseActivities,
  contacts as baseContacts,
  currentUser,
  moduleById,
  partners as basePartners,
  requests as baseRequests,
  type Activity,
  type ActivityType,
  type Contact,
  type ContactMethod,
  type Partner,
  type PartnerRequest,
  type RequestStatus,
  type SupportTicket,
} from "@/data"
import { withStatus, type StatusOverrides } from "@/lib/dashboard"

/**
 * Changes made in this session, laid over the shared data in src/data. The data itself is never
 * copied or edited: every screen reads base data plus these edits through useCrm().
 * Nothing is saved after a reload; this is a prototype.
 */
interface Edits {
  /** Activity added on screen, newest first. */
  addedActivity: Activity[]
  /** A partner's full contact list, once any contact of theirs has been added or edited. */
  contacts: Record<string, Contact[]>
  /** A partner's assigned module IDs, once changed on screen. */
  assignments: Record<string, string[]>
  /** Last contact, once it moves forward because of logged activity. */
  lastContact: Record<string, { at: string; method: ContactMethod }>
  /** Request status changes. */
  statuses: StatusOverrides
  /** Internal agency support tickets created on screen. */
  tickets: SupportTicket[]
}

const EMPTY: Edits = { addedActivity: [], contacts: {}, assignments: {}, lastContact: {}, statuses: {}, tickets: [] }

/** Activity types a PRS can log by hand. "Training assigned" comes from assigning modules. */
export const LOGGABLE_TYPES = ["call", "email", "meeting", "event"] as const satisfies readonly ActivityType[]
export type LoggableType = (typeof LOGGABLE_TYPES)[number]

const METHOD_FOR_TYPE: Record<LoggableType, ContactMethod> = {
  call: "call",
  email: "email",
  meeting: "in person",
  event: "forum",
}

const group = <T extends { partnerId: string }>(items: readonly T[]) => {
  const map = new Map<string, T[]>()
  for (const item of items) map.set(item.partnerId, [...(map.get(item.partnerId) ?? []), item])
  return map
}

const baseContactsBy = group(baseContacts)
const baseActivityBy = group(baseActivities) // newest first, as in src/data

/** Modules assigned in the seed data: every "training assigned" entry, oldest first, no repeats. */
const baseAssignments = new Map(
  basePartners.map((p) => [
    p.id,
    [...new Set((baseActivityBy.get(p.id) ?? []).toReversed().flatMap((a) => (a.moduleId ? [a.moduleId] : [])))],
  ]),
)

/** A timestamp for a chosen local date: now if it's today, otherwise noon that day. */
function timestampFor(date: string, now = new Date()): string {
  const [y, m, d] = date.split("-").map(Number)
  const at = new Date(y, m - 1, d, 12)
  const isToday = at.toDateString() === now.toDateString()
  return (isToday ? now : at).toISOString()
}

export interface NewActivity {
  type: LoggableType
  /** YYYY-MM-DD */
  date: string
  summary: string
  requestId?: string
}

export type ContactInput = Omit<Contact, "id" | "partnerId"> & { id?: string }

interface Crm {
  partners: Partner[]
  partnerById: Map<string, Partner>
  requests: PartnerRequest[]
  requestById: Map<string, PartnerRequest>
  /** Changes the status and logs it on the partner's activity. */
  setRequestStatus: (requestId: string, status: RequestStatus) => void
  activityForRequest: (requestId: string) => Activity[]
  ticketForRequest: (requestId: string) => SupportTicket | undefined
  /** Opens an agency support ticket, links the host, and moves the request to Waiting on agency. */
  createSupportTicket: (requestId: string, hostPartnerId: string) => SupportTicket
  contactsFor: (partnerId: string) => Contact[]
  activityFor: (partnerId: string) => Activity[]
  assignedModulesFor: (partnerId: string) => string[]
  logActivity: (partnerId: string, input: NewActivity) => Activity
  assignModules: (
    partnerId: string,
    moduleIds: string[],
    requestId?: string,
  ) => { added: string[]; removed: string[] }
  saveContact: (partnerId: string, input: ContactInput) => Contact
}

const CrmContext = createContext<Crm | null>(null)

export function CrmProvider({ children }: { children: ReactNode }) {
  const [edits, setEdits] = useState<Edits>(EMPTY)
  // IDs for things created on screen. Only advanced in event handlers, never during render.
  const seq = useRef(0)
  const nextId = (prefix: string) => `${prefix}-new-${++seq.current}`

  const contactsFor = useCallback(
    (id: string) => edits.contacts[id] ?? baseContactsBy.get(id) ?? [],
    [edits.contacts],
  )
  const activityFor = useCallback(
    (id: string) =>
      [...edits.addedActivity.filter((a) => a.partnerId === id), ...(baseActivityBy.get(id) ?? [])].sort(
        (a, b) => b.at.localeCompare(a.at),
      ),
    [edits.addedActivity],
  )
  const assignedModulesFor = useCallback(
    (id: string) => edits.assignments[id] ?? baseAssignments.get(id) ?? [],
    [edits.assignments],
  )

  const partners = useMemo(
    () =>
      basePartners.map((p) => {
        const last = edits.lastContact[p.id]
        const primary = edits.contacts[p.id]?.find((c) => c.primary)
        if (!last && !primary) return p
        return {
          ...p,
          ...(last && { lastContactAt: last.at, lastContactMethod: last.method }),
          ...(primary && { contact: { name: primary.name, email: primary.email, phone: primary.phone } }),
        }
      }),
    [edits.lastContact, edits.contacts],
  )
  const partnerById = useMemo(() => new Map(partners.map((p) => [p.id, p])), [partners])
  const requests = useMemo(() => withStatus(baseRequests, edits.statuses), [edits.statuses])
  const requestById = useMemo(() => new Map(requests.map((r) => [r.id, r])), [requests])

  /** A "request update" entry: logged on the activity, but not a contact. */
  const requestUpdate = useCallback(
    (partnerId: string, requestId: string, summary: string): Activity => ({
      id: nextId(partnerId),
      partnerId,
      type: "request update",
      at: new Date().toISOString(),
      summary,
      loggedBy: currentUser.id,
      requestId,
    }),
    [],
  )

  const setRequestStatus = useCallback(
    (id: string, status: RequestStatus) => {
      const r = requestById.get(id)
      if (!r || r.status === status) return
      const entry = requestUpdate(r.partnerId, id, `Request status: ${r.status} → ${status}.`)
      setEdits((e) => ({
        ...e,
        statuses: { ...e.statuses, [id]: status },
        addedActivity: [entry, ...e.addedActivity],
      }))
    },
    [requestById, requestUpdate],
  )

  const activityForRequest = useCallback(
    (requestId: string) =>
      [...edits.addedActivity, ...baseActivities]
        .filter((a) => a.requestId === requestId)
        .sort((a, b) => b.at.localeCompare(a.at)),
    [edits.addedActivity],
  )
  const ticketForRequest = useCallback(
    (requestId: string) => edits.tickets.find((t) => t.requestId === requestId),
    [edits.tickets],
  )

  const createSupportTicket = useCallback(
    (requestId: string, hostPartnerId: string) => {
      const r = requestById.get(requestId)
      const host = partnerById.get(hostPartnerId)
      if (!r || !host) throw new Error("Unknown request or host")
      const ticket: SupportTicket = {
        id: `ST-${1000 + edits.tickets.length + 1}`,
        requestId,
        hostPartnerId,
        createdAt: new Date().toISOString(),
        createdBy: currentUser.id,
        status: "Open",
      }
      const requester = partnerById.get(r.partnerId)!
      const entries = [
        requestUpdate(
          r.partnerId,
          requestId,
          `Requested agency event support (${ticket.id}) with ${host.name} as host. Status: ${r.status} → Waiting on agency.`,
        ),
        requestUpdate(hostPartnerId, requestId, `Proposed as host for ${requester.name}'s event (${ticket.id}).`),
      ]
      setEdits((e) => ({
        ...e,
        tickets: [...e.tickets, ticket],
        statuses: { ...e.statuses, [requestId]: "Waiting on agency" },
        addedActivity: [...entries, ...e.addedActivity],
      }))
      return ticket
    },
    [requestById, partnerById, requestUpdate, edits.tickets.length],
  )

  const logActivity = useCallback(
    (partnerId: string, input: NewActivity) => {
      const at = timestampFor(input.date)
      const entry: Activity = {
        id: nextId(partnerId),
        partnerId,
        type: input.type,
        at,
        summary: input.summary.trim(),
        loggedBy: currentUser.id,
        ...(input.requestId && { requestId: input.requestId }),
      }
      const current = partnerById.get(partnerId)?.lastContactAt ?? ""
      setEdits((e) => ({
        ...e,
        addedActivity: [entry, ...e.addedActivity],
        // Last contact only moves forward: logging an older call doesn't make it earlier.
        lastContact:
          at > current ? { ...e.lastContact, [partnerId]: { at, method: METHOD_FOR_TYPE[input.type] } } : e.lastContact,
      }))
      return entry
    },
    [partnerById],
  )

  const assignModules = useCallback(
    (partnerId: string, moduleIds: string[], requestId?: string) => {
      const before = assignedModulesFor(partnerId)
      const added = moduleIds.filter((m) => !before.includes(m))
      const removed = before.filter((m) => !moduleIds.includes(m))
      const now = new Date().toISOString()
      const entries: Activity[] = added.map((m) => ({
        id: nextId(partnerId),
        partnerId,
        type: "training assigned",
        at: now,
        summary: `Assigned “${moduleById.get(m)?.title ?? m}” to their staff.`,
        loggedBy: currentUser.id,
        moduleId: m,
        ...(requestId && { requestId }),
      }))
      // Assigning training isn't a contact, so last contact doesn't change.
      setEdits((e) => ({
        ...e,
        addedActivity: [...entries, ...e.addedActivity],
        assignments: { ...e.assignments, [partnerId]: [...before.filter((m) => moduleIds.includes(m)), ...added] },
      }))
      return { added, removed }
    },
    [assignedModulesFor],
  )

  const saveContact = useCallback(
    (partnerId: string, input: ContactInput) => {
      const list = contactsFor(partnerId)
      const id = input.id ?? nextId(`${partnerId}-c`)
      const saved: Contact = { ...input, id, partnerId }
      let next = input.id ? list.map((c) => (c.id === id ? saved : c)) : [...list, saved]
      // Exactly one primary: a new primary takes the label from the old one.
      if (saved.primary) next = next.map((c) => (c.id === id ? c : { ...c, primary: false }))
      if (!next.some((c) => c.primary)) next = next.map((c, i) => (i === 0 ? { ...c, primary: true } : c))
      // Primary first.
      next = [...next].sort((a, b) => Number(b.primary) - Number(a.primary))
      setEdits((e) => ({ ...e, contacts: { ...e.contacts, [partnerId]: next } }))
      return saved
    },
    [contactsFor],
  )

  const value = useMemo<Crm>(
    () => ({
      partners,
      partnerById,
      requests,
      requestById,
      setRequestStatus,
      activityForRequest,
      ticketForRequest,
      createSupportTicket,
      contactsFor,
      activityFor,
      assignedModulesFor,
      logActivity,
      assignModules,
      saveContact,
    }),
    [partners, partnerById, requests, requestById, setRequestStatus, activityForRequest, ticketForRequest, createSupportTicket, contactsFor, activityFor, assignedModulesFor, logActivity, assignModules, saveContact],
  )
  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCrm(): Crm {
  const crm = useContext(CrmContext)
  if (!crm) throw new Error("useCrm must be used inside CrmProvider")
  return crm
}
