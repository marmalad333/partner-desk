import { useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, FileText, History, Phone } from "lucide-react"
import { calendarDaysBetween } from "@/data/dates"
import ActivityTimeline from "@/components/app/ActivityTimeline"
import { Button } from "@/components/ui/button"
import { formatRequestId } from "@/lib/links"
import { formatDaysAgo } from "@/lib/partner-table"
import { ProfileCard } from "@/pages/partners/PartnerProfile"
import LogActivityPanel from "@/pages/partners/actions/LogActivityPanel"
import PartnerSummary, { linkClass } from "@/pages/requests/PartnerSummary"
import StatusActions from "@/pages/requests/StatusActions"
import TrainingSection from "@/pages/requests/TrainingSection"
import EventSection from "@/pages/requests/EventSection"
import type { ListReturnState, RequestNavState } from "@/pages/requests/navigation"
import { useCrm } from "@/state/crm"
import StatusPill from "@/components/app/StatusPill"

const fullDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" })

export default function RequestView() {
  const { id = "" } = useParams()
  const crm = useCrm()
  const navigate = useNavigate()
  const nav = (useLocation().state ?? {}) as RequestNavState
  const [now] = useState(() => new Date())
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [logOpen, setLogOpen] = useState(false)
  const [logKey, setLogKey] = useState(0)

  const request = crm.requestById.get(id)
  const partner = request ? crm.partnerById.get(request.partnerId) : undefined
  const primary = partner ? crm.contactsFor(partner.id).find((c) => c.primary) : undefined
  const title = request && partner ? `${request.type} request: ${partner.name}` : "Request not found"

  useEffect(() => {
    document.title = `${title} · Partner Desk`
  }, [title])
  // Arriving from a list: start reading at the title.
  useEffect(() => titleRef.current?.focus(), [id])

  const back = nav.from ?? "/requests"
  const backLabel = nav.fromLabel ?? "Requests"
  const backLink = (
    <Link
      to={back}
      state={{ focusRequest: id } satisfies ListReturnState}
      onClick={(e) => {
        // Prefer going back in history, so the list's own history entry (and its filters) is reused.
        if (nav.from && !e.metaKey && !e.ctrlKey) {
          e.preventDefault()
          navigate(-1)
        }
      }}
      className={`${linkClass} -mb-4 flex items-center gap-1.5`}
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Back to {backLabel}
    </Link>
  )

  if (!request || !partner) {
    return (
      <>
        {backLink}
        <h1 ref={titleRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">
          Request not found
        </h1>
        <p className="text-muted-foreground">There's no request with the ID “{id}”.</p>
      </>
    )
  }

  const submitted = new Date(request.submittedAt)
  const firstName = primary?.name.split(" ")[0]

  return (
    <>
      {backLink}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1
            ref={titleRef}
            tabIndex={-1}
            // Focused on arrival so screen readers start here; not interactive, so no focus ring.
            className="text-2xl font-semibold tracking-tight outline-none"
          >
            {title}
          </h1>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
            <span className="sr-only">Status: </span>
            <StatusPill status={request.status} />
            <span className="text-muted-foreground">
              Submitted <time dateTime={request.submittedAt}>{fullDate.format(submitted)}</time> (
              {formatDaysAgo(calendarDaysBetween(submitted, now)).toLowerCase()}) · {formatRequestId(request.id)}
            </span>
          </p>
        </div>
        <StatusActions request={request} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <ProfileCard id="request-heading" icon={FileText} title="Request">
            <p className="text-base text-pretty">{request.description}</p>
          </ProfileCard>
          {request.type === "Training" && <TrainingSection partner={partner} request={request} />}
          {request.type === "Event support" && <EventSection partner={partner} request={request} now={now} />}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <PartnerSummary
            partner={partner}
            now={now}
            action={
              <Button
                variant="outline"
                className="w-fit"
                aria-haspopup="dialog"
                onClick={() => {
                  setLogKey((k) => k + 1)
                  setLogOpen(true)
                }}
              >
                <Phone aria-hidden="true" />
                Log call
              </Button>
            }
          />
          <ProfileCard id="request-activity-heading" icon={History} title="Activity on this request">
            <ActivityTimeline
              activity={crm.activityForRequest(request.id)}
              now={now}
              emptyText="Nothing logged on this request yet."
            />
          </ProfileCard>
        </div>
      </div>

      <LogActivityPanel
        key={logKey}
        partner={partner}
        open={logOpen}
        onOpenChange={setLogOpen}
        requestId={request.id}
        title="Log call"
        initial={{
          type: "call",
          summary: `Called ${firstName ?? "them"} about their ${request.type.toLowerCase()} request: “${request.description}”`,
        }}
      />
    </>
  )
}
