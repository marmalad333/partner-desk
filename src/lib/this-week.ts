import {
  ACTIVITY_TYPES,
  currentUser,
  moduleById,
  PIPELINE_STAGES,
  PRS_BY_REGION,
  type Activity,
  type ActivityType,
  type Partner,
  type PartnerEvent,
  type PartnerRequest,
  type PipelineStage,
  type Prospect,
  type SupportTicket,
} from "@/data"
import { localDate, startOfDay } from "@/data/dates"

export type WeekScope = "you" | "team"

/** The last 7 days, today included. A rolling window, so the summary is never empty on a Monday. */
export function weekWindow(now: Date): { start: Date; end: Date } {
  const start = startOfDay(now)
  start.setDate(start.getDate() - 6)
  return { start, end: now }
}

export type Win =
  | { kind: "closed"; at: string; request: PartnerRequest }
  | { kind: "training"; at: string; activity: Activity; moduleTitle: string }
  | { kind: "event"; at: string; event: PartnerEvent }
  | { kind: "move"; at: string; prospect: Prospect; stage: PipelineStage }

export type Waiting =
  | { kind: "request"; at: string; request: PartnerRequest; ticket?: SupportTicket }
  | { kind: "event"; at: string; event: PartnerEvent }

export interface WeekSummary {
  start: Date
  opened: PartnerRequest[]
  closed: PartnerRequest[]
  activity: Activity[]
  byType: { type: ActivityType; count: number }[]
  trainings: Activity[]
  eventsHeld: PartnerEvent[]
  moves: { prospect: Prospect; stage: PipelineStage; at: string }[]
  wins: Win[]
  waiting: Waiting[]
}

interface Input {
  partnerById: Map<string, Partner>
  requests: readonly PartnerRequest[]
  activity: readonly Activity[]
  events: readonly PartnerEvent[]
  prospects: readonly Prospect[]
  tickets: readonly SupportTicket[]
}

/**
 * What happened in the last 7 days. "You" means: requests and events in your regions,
 * activity you logged, and pipeline moves you made. "Team" is everything.
 */
export function summarizeWeek(data: Input, scope: WeekScope, now: Date): WeekSummary {
  const { start } = weekWindow(now)
  const startDay = localDate(start)
  const today = localDate(now)
  const inWeek = (iso?: string) => Boolean(iso) && new Date(iso!) >= start && new Date(iso!) <= now
  const mine = (partnerId: string) => {
    const p = data.partnerById.get(partnerId)
    return scope === "team" || (p !== undefined && PRS_BY_REGION[p.region] === currentUser.id)
  }
  const mineRegion = (region: Partner["region"]) => scope === "team" || PRS_BY_REGION[region] === currentUser.id
  const byMe = (staffId: string) => scope === "team" || staffId === currentUser.id

  const requests = data.requests.filter((r) => mine(r.partnerId))
  const opened = requests.filter((r) => inWeek(r.submittedAt))
  const closed = requests.filter((r) => r.status === "Closed" && inWeek(r.closedAt))
  const activity = data.activity.filter((a) => byMe(a.loggedBy) && inWeek(a.at))
  const byType = ACTIVITY_TYPES.map((type) => ({ type, count: activity.filter((a) => a.type === type).length }))
  const trainings = activity.filter((a) => a.type === "training assigned")
  const eventsHeld = data.events.filter(
    (e) => mineRegion(e.region) && e.status === "Completed" && e.date >= startDay && e.date <= today,
  )
  const moves = data.prospects.flatMap((p) =>
    p.history.slice(1).flatMap((m) => (byMe(m.by) && inWeek(m.at) ? [{ prospect: p, stage: m.stage, at: m.at }] : [])),
  )

  const wins: Win[] = [
    ...closed.map((r): Win => ({ kind: "closed", at: r.closedAt!, request: r })),
    ...trainings.map((a): Win => ({
      kind: "training",
      at: a.at,
      activity: a,
      moduleTitle: moduleById.get(a.moduleId!)?.title ?? "a module",
    })),
    ...eventsHeld.map((e): Win => ({ kind: "event", at: `${e.date}T12:00:00`, event: e })),
    // Only moves forward count as wins.
    ...moves
      .filter((m) => PIPELINE_STAGES.indexOf(m.stage) > 0)
      .map((m): Win => ({ kind: "move", at: m.at, prospect: m.prospect, stage: m.stage })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())

  const waiting: Waiting[] = [
    ...requests
      .filter((r) => r.status === "Waiting on agency")
      .map((r): Waiting => ({
        kind: "request",
        at: r.submittedAt,
        request: r,
        ticket: data.tickets.find((t) => t.requestId === r.id),
      })),
    ...data.events
      .filter((e) => mineRegion(e.region) && e.status === "Planning" && e.date >= today)
      .map((e): Waiting => ({ kind: "event", at: `${e.date}T12:00:00`, event: e })),
  ].sort((a, b) => a.at.localeCompare(b.at))

  return { start, opened, closed, activity, byType, trainings, eventsHeld, moves, wins, waiting }
}
