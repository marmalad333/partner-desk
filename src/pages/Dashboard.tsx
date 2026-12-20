import { useMemo, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowRight, CalendarClock, GraduationCap, Hourglass, Inbox, MapPinOff } from "lucide-react"
import { currentUser, partners } from "@/data"
import {
  coverageByRegion,
  formatRegionList,
  greeting,
  OPEN_STATUSES,
  openQueue,
  overdueSummary,
  type OpenStatus,
  pluralize,
  regionsWithoutFullService,
  trainingByTier,
  requestSummary,
} from "@/lib/dashboard"
import CoverageChart from "@/pages/dashboard/CoverageChart"
import TrainingProgress from "@/pages/dashboard/TrainingProgress"
import PageHeader from "@/components/app/PageHeader"
import { useCrm } from "@/state/crm"
import SectionHeading from "@/components/app/SectionHeading"
import RequestTable, { type StatusTab } from "@/pages/requests/RequestTable"
import { useArrivalFocus } from "@/pages/requests/navigation"
import SummaryCards, { type SummaryItem } from "@/pages/dashboard/SummaryCards"

type QueueFilter = "All" | OpenStatus

const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
})

/** YYYY-MM-DD in local time (toISOString would use UTC). */
const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

const partnerById = new Map(partners.map((p) => [p.id, p]))
// Partner data doesn't change on this screen, so these are computed once.
const coverage = coverageByRegion(partners)
const coverageGaps = regionsWithoutFullService(coverage)
const training = trainingByTier(partners)
const fullyTrained = training.reduce((n, t) => n + t.complete, 0)

/** Scrolls a section heading into view and moves keyboard focus to it. */
function goTo(el: HTMLElement | null) {
  if (!el) return
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  el.focus({ preventScroll: true })
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
}

export default function Dashboard() {
  // "Now" is fixed for the life of the page so relative dates don't shift between renders.
  const [now] = useState(() => new Date())
  // Request statuses and partner details come from shared state, so edits made here or on a
  // partner profile show up in both places.
  const crm = useCrm()
  const [filter, setFilter] = useState<QueueFilter>("All")
  // Coming back from a request page: focus the row that was opened.
  const arrival = useArrivalFocus()
  const requestsHeading = useRef<HTMLHeadingElement>(null)
  const coverageHeading = useRef<HTMLHeadingElement>(null)
  const trainingHeading = useRef<HTMLHeadingElement>(null)

  const navigate = useNavigate()
  const summary = useMemo(() => requestSummary(crm.requests, now), [crm.requests, now])
  // From shared state, so logging a contact anywhere clears that partner from the count.
  const overdue = useMemo(() => overdueSummary(crm.partners, now), [crm.partners, now])
  const queue = useMemo(() => openQueue(crm.requests), [crm.requests])
  const visible = filter === "All" ? queue : queue.filter((r) => r.status === filter)
  const tabs: StatusTab<QueueFilter>[] = (["All", ...OPEN_STATUSES] as QueueFilter[]).map((f) => ({
    value: f,
    label: f === "All" ? "All open" : f,
    count: f === "All" ? summary.open : summary.byStatus[f],
  }))

  function showRequests(f: QueueFilter) {
    setFilter(f)
    goTo(requestsHeading.current)
  }

  const waiting = summary.byStatus["Waiting on agency"]
  const cards: SummaryItem[] = [
    {
      key: "new",
      label: "New requests",
      icon: Inbox,
      value: summary.byStatus.New,
      context: `${summary.newToday} came in today`,
      onSelect: () => showRequests("New"),
    },
    {
      key: "waiting",
      label: "Waiting on agency",
      icon: Hourglass,
      value: waiting,
      context:
        summary.oldestWaitingDays === null
          ? "Nothing waiting"
          : `Oldest sent ${pluralize(summary.oldestWaitingDays, "day")} ago`,
      onSelect: () => showRequests("Waiting on agency"),
    },
    {
      key: "overdue",
      label: "Overdue for check-in",
      icon: CalendarClock,
      value: overdue.count,
      context:
        overdue.mostDaysOverdue === null
          ? "Everyone is up to date"
          : `Longest ${pluralize(overdue.mostDaysOverdue, "day")} past due`,
      onSelect: () => navigate("/partners?view=overdue"),
    },
    {
      key: "trained",
      label: "Partners fully trained",
      icon: GraduationCap,
      value: fullyTrained,
      context: `of ${partners.length} partners`,
      onSelect: () => goTo(trainingHeading.current),
    },
    {
      key: "gaps",
      label: "Regions with no Full-service partner",
      icon: MapPinOff,
      value: coverageGaps.length,
      context: coverageGaps.length ? formatRegionList(coverageGaps) : "Every region has one",
      onSelect: () => goTo(coverageHeading.current),
    },
  ]

  return (
    <>
      <PageHeader title={`${greeting(now)}, ${currentUser.firstName}`}>
        <p className="text-muted-foreground">
          <time dateTime={localDate(now)}>{dateFormat.format(now)}</time>
        </p>
        <p className="mt-2 tabular-nums">
          {pluralize(summary.newToday, "new request")} today · {waiting} waiting on the agency
        </p>
      </PageHeader>

      <SummaryCards items={cards} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="requests-heading" className="flex min-w-0 flex-col gap-3">
          <SectionHeading id="requests-heading" ref={requestsHeading} icon={Inbox}>
            Requests
          </SectionHeading>
          <RequestTable
            rows={visible}
            tabs={tabs}
            tab={filter}
            onTabChange={setFilter}
            partnerName={(id) => partnerById.get(id)?.name ?? "Unknown partner"}
            now={now}
            fill
            emptyText="No open requests with this status."
            focusId={arrival.focusId}
            onArrivalFocus={(found) => {
              // A request closed on its page has left the queue; land on the heading instead.
              if (!found) requestsHeading.current?.focus()
              arrival.done()
            }}
          />
        </section>
        <div className="flex min-w-0 flex-col gap-8">
          <CoverageChart ref={coverageHeading} coverage={coverage} gaps={coverageGaps} />
          <TrainingProgress ref={trainingHeading} training={training} />
        </div>
      </div>

      <Link
        to="/partners"
        className="flex w-fit items-center gap-1.5 rounded-sm font-medium text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/75"
      >
        View all partners
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>

    </>
  )
}
