import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react"
import {
  activities as baseActivities,
  contacts as baseContacts,
  currentUser,
  events as baseEvents,
  prospects as baseProspects,
  PRS_BY_REGION,
  moduleById,
  partners as basePartners,
  requests as baseRequests,
  type Activity,
  type ActivityType,
  type Contact,
  type ContactMethod,
  type Partner,
  type PartnerEvent,
  type PartnerRequest,
  type PipelineStage,
  type Prospect,
  type RequestStatus,
  type SupportTicket,
} from "@/data"
import { assignedSummary } from "@/data/activity"
import { withStatus, type StatusOverrides } from "@/lib/dashboard"
import { formatRequestId } from "@/lib/links"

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
  /** When a request was closed on screen; null once it's reopened. */
  closedAt: Record<string, string | null>
  /** Events added on screen. */
  addedEvents: PartnerEvent[]
  /** Prospects added or changed on screen, by id. */
  prospects: Record<string, Prospect>
}

const EMPTY: Edits = {
  addedActivity: [],
  contacts: {},
  assignments: {},
  lastContact: {},
  statuses: {},
  tickets: [],
  closedAt: {},
  addedEvents: [],
  prospects: {},
}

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

export type EventInput = Omit<PartnerEvent, "id" | "region">

export type ProspectInput = Omit<Prospect, "id" | "region" | "owner" | "history">

// eslint-disable-next-line react-refresh/only-export-components
export const INTRO_FORMATS = ["Call", "Video", "On site"] as const
export type IntroFormat = (typeof INTRO_FORMATS)[number]

export interface IntroInput {
  /** YYYY-MM-DD */
  date: string
  /** HH:MM, 24-hour */
  time: string
  format: IntroFormat
}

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
  /** Every activity entry, seeded and on screen, newest first. */
  allActivity: Activity[]
  tickets: SupportTicket[]
  events: PartnerEvent[]
  addEvent: (input: EventInput) => PartnerEvent
  prospects: Prospect[]
  addProspect: (input: ProspectInput, region: Prospect["region"]) => Prospect
  /** Moves a prospect to a stage and records the move. */
  moveProspect: (id: string, stage: PipelineStage) => void
  /** Sets the next step to an intro meeting; a New inquiry moves to Intro scheduled. */
  scheduleIntro: (id: string, input: IntroInput) => Prospect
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
  const requests = useMemo(
    () =>
      withStatus(baseRequests, edits.statuses).map((r) => {
        if (!(r.id in edits.closedAt)) return r
        const at = edits.closedAt[r.id]
        if (at) return { ...r, closedAt: at }
        const { closedAt: _, ...open } = r
        return open
      }),
    [edits.statuses, edits.closedAt],
  )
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
      const entry = requestUpdate(
        r.partnerId,
        id,
        `${currentUser.name} moved ${formatRequestId(id)} from ${r.status} to ${status}.`,
      )
      setEdits((e) => ({
        ...e,
        statuses: { ...e.statuses, [id]: status },
        // Closing records when; reopening clears it.
        closedAt:
          status === "Closed" || r.status === "Closed"
            ? { ...e.closedAt, [id]: status === "Closed" ? entry.at : null }
            : e.closedAt,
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
          `${currentUser.name} requested agency event support (${ticket.id}) with ${host.name} as host. ${formatRequestId(requestId)} moved from ${r.status} to Waiting on agency.`,
        ),
        requestUpdate(
          hostPartnerId,
          requestId,
          `${host.name} proposed as host for ${requester.name}'s event (${ticket.id}).`,
        ),
      ]
      setEdits((e) => ({
        ...e,
        tickets: [...e.tickets, ticket],
        statuses: { ...e.statuses, [requestId]: "Waiting on agency" },
        closedAt: r.status === "Closed" ? { ...e.closedAt, [requestId]: null } : e.closedAt,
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
        summary: assignedSummary(currentUser.name, moduleById.get(m)?.title ?? m, partnerById.get(partnerId)?.name ?? "the partner"),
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
    [assignedModulesFor, partnerById],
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

  const allActivity = useMemo(
    () => [...edits.addedActivity, ...baseActivities].sort((a, b) => b.at.localeCompare(a.at)),
    [edits.addedActivity],
  )

  const events = useMemo(
    () => [...baseEvents, ...edits.addedEvents].sort((a, b) => a.date.localeCompare(b.date)),
    [edits.addedEvents],
  )
  const addEvent = useCallback(
    (input: EventInput) => {
      const host = partnerById.get(input.hostPartnerId)
      if (!host) throw new Error("Unknown host")
      const event: PartnerEvent = { ...input, id: nextId("ev"), title: input.title.trim(), region: host.region }
      setEdits((e) => ({ ...e, addedEvents: [...e.addedEvents, event] }))
      return event
    },
    [partnerById],
  )

  const prospects = useMemo(() => {
    const base = baseProspects.map((p) => edits.prospects[p.id] ?? p)
    const added = Object.values(edits.prospects).filter((p) => !baseProspects.some((b) => b.id === p.id))
    return [...base, ...added]
  }, [edits.prospects])
  const prospectById = useMemo(() => new Map(prospects.map((p) => [p.id, p])), [prospects])

  const addProspect = useCallback((input: ProspectInput, region: Prospect["region"]) => {
    const at = new Date().toISOString()
    const prospect: Prospect = {
      ...input,
      id: nextId("pp"),
      region,
      owner: PRS_BY_REGION[region],
      history: [{ stage: input.stage, at, by: currentUser.id }],
    }
    setEdits((e) => ({ ...e, prospects: { ...e.prospects, [prospect.id]: prospect } }))
    return prospect
  }, [])

  const moveProspect = useCallback(
    (id: string, stage: PipelineStage) => {
      const p = prospectById.get(id)
      if (!p || p.stage === stage) return
      const moved: Prospect = {
        ...p,
        stage,
        history: [...p.history, { stage, at: new Date().toISOString(), by: currentUser.id }],
      }
      setEdits((e) => ({ ...e, prospects: { ...e.prospects, [id]: moved } }))
    },
    [prospectById],
  )

  const scheduleIntro = useCallback(
    (id: string, { date, time, format }: IntroInput) => {
      const p = prospectById.get(id)
      if (!p) throw new Error("Unknown prospect")
      const [h, m] = time.split(":").map(Number)
      const clock = new Date(2000, 0, 1, h, m).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
      const advance = p.stage === "New inquiry"
      const next: Prospect = {
        ...p,
        nextStep: `Intro meeting (${format.toLowerCase()}), ${clock}`,
        nextStepDate: date,
        ...(advance && {
          stage: "Intro scheduled",
          history: [...p.history, { stage: "Intro scheduled", at: new Date().toISOString(), by: currentUser.id }],
        }),
      }
      setEdits((e) => ({ ...e, prospects: { ...e.prospects, [id]: next } }))
      return next
    },
    [prospectById],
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
      allActivity,
      tickets: edits.tickets,
      events,
      addEvent,
      prospects,
      addProspect,
      moveProspect,
      scheduleIntro,
    }),
    [partners, partnerById, requests, requestById, setRequestStatus, activityForRequest, ticketForRequest, createSupportTicket, contactsFor, activityFor, assignedModulesFor, logActivity, assignModules, saveContact, allActivity, edits.tickets, events, addEvent, prospects, addProspect, moveProspect, scheduleIntro],
  )
  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCrm(): Crm {
  const crm = useContext(CrmContext)
  if (!crm) throw new Error("useCrm must be used inside CrmProvider")
  return crm
}
