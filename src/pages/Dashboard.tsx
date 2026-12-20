import { useMemo, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ArrowRight, GraduationCap, Hourglass, Inbox, MapPinOff } from "lucide-react"
import { currentUser, partners, type RequestStatus } from "@/data"
import {
  coverageByRegion,
  formatRegionList,
  greeting,
  openQueue,
  pluralize,
  regionsWithoutFullService,
  trainingByTier,
  requestSummary,
} from "@/lib/dashboard"
import CoverageChart from "@/pages/dashboard/CoverageChart"
import TrainingProgress from "@/pages/dashboard/TrainingProgress"
import PageHeader from "@/components/app/PageHeader"
import { useCrm } from "@/state/crm"
import RequestSheet from "@/pages/dashboard/RequestSheet"
import RequestsQueue, { requestButtonId, type QueueFilter } from "@/pages/dashboard/RequestsQueue"
import SummaryCards, { type SummaryItem } from "@/pages/dashboard/SummaryCards"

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
  // ?request=r-007 opens that request's panel (links from partner profiles use this).
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const id = searchParams.get("request")
    return crm.requests.some((r) => r.id === id && r.status !== "Closed") ? id : null
  })
  const requestsHeading = useRef<HTMLHeadingElement>(null)
  const coverageHeading = useRef<HTMLHeadingElement>(null)
  const trainingHeading = useRef<HTMLHeadingElement>(null)
  // The last request opened, so focus can go back to its row when the panel closes.
  const lastOpenedId = useRef<string | null>(selectedId)

  function openRequest(id: string) {
    lastOpenedId.current = id
    setSelectedId(id)
  }

  const liveRequests = crm.requests
  const summary = useMemo(() => requestSummary(liveRequests, now), [liveRequests, now])
  const queue = useMemo(() => openQueue(liveRequests), [liveRequests])

  const selected = liveRequests.find((r) => r.id === selectedId) ?? null
  const selectedPartner = selected ? (crm.partnerById.get(selected.partnerId) ?? null) : null

  function setStatus(id: string, status: RequestStatus) {
    crm.setRequestStatus(id, status)
  }

  function closeRequest() {
    setSelectedId(null)
    if (searchParams.has("request")) setSearchParams({}, { replace: true })
  }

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
        <RequestsQueue
          ref={requestsHeading}
          queue={queue}
          summary={summary}
          partnerName={(id) => partnerById.get(id)?.name ?? "Unknown partner"}
          filter={filter}
          onFilterChange={setFilter}
          selectedId={selectedId}
          onOpen={openRequest}
          now={now}
        />
        <div className="flex min-w-0 flex-col gap-8">
          <CoverageChart ref={coverageHeading} coverage={coverage} gaps={coverageGaps} />
          <TrainingProgress ref={trainingHeading} training={training} />
        </div>
      </div>

      <Link
        to="/partners"
        className="flex w-fit items-center gap-1.5 rounded-sm font-medium text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        View all partners
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>

      <RequestSheet
        request={selected}
        partner={selectedPartner}
        onOpenChange={(open) => !open && closeRequest()}
        onSetStatus={setStatus}
        onReturnFocus={() => {
          // The row may have left the current filter after a status change; fall back to the heading.
          const id = lastOpenedId.current
          const button = id ? document.getElementById(requestButtonId(id)) : null
          ;(button ?? requestsHeading.current)?.focus()
        }}
        now={now}
      />
    </>
  )
}
