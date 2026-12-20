import { useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { CalendarDays, MapPinned, Ticket } from "lucide-react"
import { toast } from "sonner"
import { locationFor, staffById, type Partner, type PartnerRequest } from "@/data"
import { calendarDaysBetween } from "@/data/dates"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { capacitySize } from "@/lib/capacity"
import { findHosts, fitReason, formatMiles } from "@/lib/host-finder"
import { partnerHref } from "@/lib/links"
import { ProfileCard } from "@/pages/partners/PartnerProfile"
import HostMap from "@/pages/requests/HostMap"
import { linkClass } from "@/pages/requests/PartnerSummary"
import { useCrm } from "@/state/crm"
import StatusPill from "@/components/app/StatusPill"

const longDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
})

function preferredDate(iso: string, now: Date) {
  const [y, m, d] = iso.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  const days = calendarDaysBetween(now, date)
  const rel = days === 0 ? "today" : days > 0 ? `in ${days} days` : `${-days} days ago`
  return `${longDate.format(date)} (${rel})`
}

const TOP = 5

/** "Large event space, computers" */
const services = (p: Partner) =>
  [
    p.services.capacity !== undefined ? `${capacitySize(p.services.capacity)} event space` : "Event space",
    p.services.hasComputers && "computers",
  ]
    .filter(Boolean)
    .join(", ")

export default function EventSection({
  partner,
  request,
  now,
}: {
  partner: Partner
  request: PartnerRequest
  now: Date
}) {
  const crm = useCrm()
  const ticket = crm.ticketForRequest(request.id)
  const [selected, setSelected] = useState<string | null>(ticket?.hostPartnerId ?? null)
  const origin = locationFor(partner.id)
  const attendance = request.event?.expectedAttendance ?? 0
  const candidates = useMemo(
    () => findHosts(partner, attendance, crm.partners, locationFor),
    [partner, attendance, crm.partners],
  )
  // Top 5 to start; a host already chosen further down keeps the list open.
  const [expanded, setExpanded] = useState(
    () => candidates.findIndex((c) => c.partner.id === (ticket?.hostPartnerId ?? null)) >= TOP,
  )
  const shown = expanded ? candidates : candidates.slice(0, TOP)
  const hidden = candidates.length - shown.length
  const firstExtra = useRef<HTMLButtonElement | null>(null)
  const chosen = candidates.find((c) => c.partner.id === selected)
  const event = request.event

  function requestSupport() {
    if (!chosen) return
    const t = crm.createSupportTicket(request.id, chosen.partner.id)
    toast.success(`Support ticket ${t.id} created`, {
      description: `Host: ${chosen.partner.name}. Request moved to Waiting on agency.`,
    })
    // The button is replaced by the ticket; move focus to it so it isn't lost.
    requestAnimationFrame(() => document.getElementById("ticket-heading")?.focus())
  }

  return (
    <>
      <ProfileCard id="event-heading" icon={CalendarDays} title="Event details">
        {event ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 tabular-nums">
            <dt className="text-muted-foreground">Reason</dt>
            <dd className="text-pretty">{event.reason}</dd>
            <dt className="text-muted-foreground">Preferred date</dt>
            <dd>{preferredDate(event.preferredDate, now)}</dd>
            <dt className="text-muted-foreground">Expected attendance</dt>
            <dd>About {event.expectedAttendance} people</dd>
          </dl>
        ) : (
          <p className="text-muted-foreground">No event details were given.</p>
        )}
      </ProfileCard>

      {ticket && (
        <ProfileCard id="ticket-heading" icon={Ticket} title={`Support ticket ${ticket.id}`}>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
            <dt className="text-muted-foreground">Status</dt>
            <dd>
              <StatusPill status={ticket.status} />
            </dd>
            <dt className="text-muted-foreground">Host</dt>
            <dd>
              <Link to={partnerHref(ticket.hostPartnerId)} className={linkClass}>
                {crm.partnerById.get(ticket.hostPartnerId)?.name}
              </Link>
            </dd>
            <dt className="text-muted-foreground">Created by</dt>
            <dd>{staffById.get(ticket.createdBy)?.name}</dd>
          </dl>
        </ProfileCard>
      )}

      <ProfileCard id="hosts-heading" icon={MapPinned} title="Find a host">
        <div className="flex flex-col gap-4">
          <p className="text-muted-foreground">
            Host partners with event space in Region {partner.region} and neighboring regions.
            {event &&
              ` Hosts that hold about ${attendance} people come first, then ones that are too small; nearest first.`}
          </p>

          {candidates.length === 0 || !origin ? (
            <p>No host partners with event space nearby.</p>
          ) : (
            <>
              <HostMap
                requester={{ name: partner.name, location: origin }}
                candidates={shown}
                selectedId={selected}
                onSelect={(id) => !ticket && setSelected(id)}
              />
              <ul aria-label="Map legend" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="inline-block size-3.5 rounded-xs bg-foreground" />
                  Labeled square: requesting partner
                </li>
                <li className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-4 items-center justify-center rounded-full border-2 border-primary text-xs font-semibold text-primary"
                  >
                    1
                  </span>
                  Numbered circle: host, matching the list
                </li>
                <li className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-4 items-center justify-center rounded-full border-2 border-dashed border-primary text-xs font-semibold text-primary"
                  >
                    6
                  </span>
                  Dashed: too small
                </li>
              </ul>

              <RadioGroup
                aria-labelledby="hosts-list-label"
                value={selected ?? ""}
                onValueChange={setSelected}
                disabled={Boolean(ticket)}
                className="gap-0 divide-y rounded-lg border"
              >
                <p id="hosts-list-label" className="sr-only">
                  Candidate hosts: ones that fit first, then nearest first
                </p>
                {shown.map((c, i) => {
                  const id = `host-${c.partner.id}`
                  return (
                    <div key={c.partner.id} className="flex items-start gap-3 p-3 has-data-[state=checked]:bg-accent">
                      <RadioGroupItem
                        ref={(el) => {
                          if (i === TOP) firstExtra.current = el
                        }}
                        value={c.partner.id}
                        id={id}
                        aria-describedby={`${id}-fit ${id}-where`}
                        className="mt-0.5"
                      />
                      <div className="flex min-w-0 flex-col gap-0.5 tabular-nums">
                        {/* Line 1: name and why it's listed. */}
                        <p className="flex flex-wrap items-baseline gap-x-2">
                          <Label htmlFor={id} className="leading-snug">
                            {i + 1}. {c.partner.name}
                          </Label>
                          <span id={`${id}-fit`} className={c.fits ? "" : "font-medium"}>
                            {fitReason(c, attendance)}
                          </span>
                        </p>
                        {/* Line 2: where it is and what it has. */}
                        <p id={`${id}-where`} className="text-muted-foreground">
                          {formatMiles(c.miles)} · Region {c.partner.region}
                          {c.sameRegion ? " (same region)" : ""} · {c.partner.city} · {services(c.partner)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </RadioGroup>
              {hidden > 0 && (
                <Button
                  variant="outline"
                  className="w-fit"
                  onClick={() => {
                    setExpanded(true)
                    // Land on the first host that just appeared.
                    requestAnimationFrame(() => firstExtra.current?.focus())
                  }}
                >
                  Show {hidden} more {hidden === 1 ? "host" : "hosts"}
                </Button>
              )}

              {!ticket && (
                <div className="flex flex-col gap-1.5">
                  <Button
                    className="w-fit aria-disabled:opacity-50"
                    aria-disabled={!chosen}
                    aria-describedby="support-hint"
                    onClick={requestSupport}
                  >
                    Request agency event support
                  </Button>
                  <p id="support-hint" className="text-muted-foreground">
                    {chosen
                      ? `Creates a support ticket with ${chosen.partner.name} as host and moves this request to Waiting on agency.`
                      : "Choose a host first."}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </ProfileCard>
    </>
  )
}
