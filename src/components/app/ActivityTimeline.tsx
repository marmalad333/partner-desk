import { Link } from "react-router-dom"
import { CalendarDays, ClipboardCheck, GraduationCap, Mail, Phone, Users, type LucideIcon } from "lucide-react"
import { staffById, type Activity, type ActivityType } from "@/data"
import { calendarDaysBetween } from "@/data/dates"
import { formatDaysAgo } from "@/lib/partner-table"
import { requestHref } from "@/lib/links"
import { useCrm } from "@/state/crm"
import { useRequestLinkState } from "@/pages/requests/navigation"

const fullDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })

const ACTIVITY_ICON: Record<ActivityType, LucideIcon> = {
  call: Phone,
  email: Mail,
  meeting: Users,
  "training assigned": GraduationCap,
  event: CalendarDays,
  "request update": ClipboardCheck,
}

const HAND_LOGGED = new Set<ActivityType>(["call", "email", "meeting", "event"])

const ACTIVITY_LABEL: Record<ActivityType, string> = {
  call: "Call",
  email: "Email",
  meeting: "Meeting",
  "training assigned": "Training assigned",
  event: "Event",
  "request update": "Request update",
}

interface Props {
  activity: Activity[]
  now: Date
  /** Link entries to the request they're about (on a partner profile). */
  showRequest?: boolean
  emptyText?: string
  /** Back-link label on request pages opened from here, e.g. the partner's name. */
  fromLabel?: string
}

/** Activity entries, newest first, on a vertical line. */
export default function ActivityTimeline({
  activity,
  now,
  showRequest,
  emptyText = "No activity yet.",
  fromLabel = "partner",
}: Props) {
  const crm = useCrm()
  const linkState = useRequestLinkState(fromLabel)
  if (activity.length === 0) return <p className="text-muted-foreground">{emptyText}</p>
  return (
    <ol className="flex flex-col">
      {activity.map((a, i) => {
        const Icon = ACTIVITY_ICON[a.type]
        const at = new Date(a.at)
        const last = i === activity.length - 1
        const request = showRequest && a.requestId ? crm.requestById.get(a.requestId) : undefined
        return (
          <li key={a.id} className="flex gap-3">
            {/* Icon on a vertical line; the type is also written out, so the icon isn't the only cue. */}
            <div className="flex flex-col items-center">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Icon aria-hidden="true" className="size-3.5 text-primary" />
              </span>
              {!last && <span aria-hidden="true" className="w-px flex-1 bg-border" />}
            </div>
            <div className={`flex min-w-0 flex-col gap-0.5 ${last ? "" : "pb-4"}`}>
              <p className="flex flex-wrap gap-x-2 tabular-nums">
                <span className="font-medium">
                  {ACTIVITY_LABEL[a.type]}
                  {/* Hand-logged notes are in the PRS's own words, so say who wrote them here. System
                      entries (training, request updates) already name who did what in the text. */}
                  {HAND_LOGGED.has(a.type) && ` by ${staffById.get(a.loggedBy)?.name ?? "Unknown"}`}
                </span>
                <time dateTime={a.at} className="text-muted-foreground">
                  {fullDate.format(at)} · {formatDaysAgo(calendarDaysBetween(at, now)).toLowerCase()}
                </time>
              </p>
              <p className="text-pretty">{a.summary}</p>
              {request && (
                <p>
                  <span className="text-muted-foreground">About: </span>
                  <Link
                    to={requestHref(request.id)}
                    state={linkState}
                    className="rounded-sm text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/75"
                  >
                    {request.type} request
                  </Link>
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
