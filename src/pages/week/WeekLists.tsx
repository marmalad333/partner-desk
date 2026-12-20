import { Link } from "react-router-dom"
import {
  CalendarCheck,
  CheckCircle2,
  CalendarClock,
  GraduationCap,
  Hourglass,
  MoveRight,
  type LucideIcon,
} from "lucide-react"
import { calendarDaysBetween, localDate } from "@/data/dates"
import { partnerHref, requestHref } from "@/lib/links"
import { formatDaysAgo } from "@/lib/partner-table"
import type { Waiting, Win } from "@/lib/this-week"
import { formatDay } from "@/lib/weeks"
import { useRequestLinkState } from "@/pages/requests/navigation"
import { useCrm } from "@/state/crm"

// Underlined: these links sit inside sentences, so color alone wouldn't mark them.
const link =
  "rounded-sm text-link underline decoration-1 underline-offset-2 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50"

function Item({ icon: Icon, children, when }: { icon: LucideIcon; children: React.ReactNode; when: string }) {
  return (
    <li className="flex gap-3 py-2.5">
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-pretty">{children}</p>
        <p className="text-muted-foreground tabular-nums">{when}</p>
      </div>
    </li>
  )
}

const ago = (iso: string, now: Date) => formatDaysAgo(calendarDaysBetween(new Date(iso), now))

export function WinsList({ wins, now }: { wins: Win[]; now: Date }) {
  const { partnerById } = useCrm()
  const state = useRequestLinkState("This week")
  const name = (id: string) => partnerById.get(id)?.name ?? "Unknown partner"
  if (wins.length === 0) return <p className="text-muted-foreground">Nothing yet this week.</p>
  return (
    <ul className="flex flex-col divide-y">
      {wins.map((w) => {
        switch (w.kind) {
          case "closed":
            return (
              <Item key={`c-${w.request.id}`} icon={CheckCircle2} when={`Closed ${ago(w.at, now).toLowerCase()}`}>
                Closed{" "}
                <Link to={requestHref(w.request.id)} state={state} className={link}>
                  {w.request.type.toLowerCase()} request from {name(w.request.partnerId)}
                </Link>
              </Item>
            )
          case "training":
            return (
              <Item key={`t-${w.activity.id}`} icon={GraduationCap} when={`Assigned ${ago(w.at, now).toLowerCase()}`}>
                Assigned “{w.moduleTitle}” to{" "}
                <Link to={partnerHref(w.activity.partnerId)} className={link}>
                  {name(w.activity.partnerId)}
                </Link>
              </Item>
            )
          case "event":
            return (
              <Item key={`e-${w.event.id}`} icon={CalendarCheck} when={`Held ${formatDay(w.event.date, now)}`}>
                Held {w.event.title} at{" "}
                <Link to={partnerHref(w.event.hostPartnerId)} className={link}>
                  {name(w.event.hostPartnerId)}
                </Link>{" "}
                ({w.event.expectedAttendance} expected)
              </Item>
            )
          case "move":
            return (
              <Item
                key={`m-${w.prospect.id}-${w.stage}`}
                icon={MoveRight}
                when={`Moved ${ago(w.at, now).toLowerCase()}`}
              >
                {w.prospect.orgName} {w.stage === "Active" ? "became an active partner" : `moved to ${w.stage}`}
              </Item>
            )
        }
      })}
    </ul>
  )
}

export function WaitingList({ items, now }: { items: Waiting[]; now: Date }) {
  const { partnerById } = useCrm()
  const state = useRequestLinkState("This week")
  const name = (id: string) => partnerById.get(id)?.name ?? "Unknown partner"
  if (items.length === 0) return <p className="text-muted-foreground">Nothing waiting.</p>
  return (
    <ul className="flex flex-col divide-y">
      {items.map((w) =>
        w.kind === "request" ? (
          <Item
            key={`r-${w.request.id}`}
            icon={Hourglass}
            when={`Submitted ${formatDay(localDate(new Date(w.request.submittedAt)), now)}${w.ticket ? ` · Ticket ${w.ticket.id} open` : ""}`}
          >
            Agency reply on{" "}
            <Link to={requestHref(w.request.id)} state={state} className={link}>
              {w.request.type.toLowerCase()} request from {name(w.request.partnerId)}
            </Link>
          </Item>
        ) : (
          <Item key={`e-${w.event.id}`} icon={CalendarClock} when={`Event on ${formatDay(w.event.date, now)}`}>
            Confirming {w.event.title} with{" "}
            <Link to={partnerHref(w.event.hostPartnerId)} className={link}>
              {name(w.event.hostPartnerId)}
            </Link>{" "}
            (still in planning)
          </Item>
        ),
      )}
    </ul>
  )
}
