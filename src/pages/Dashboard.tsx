import { useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { TIERS, partners, requests, type RequestStatus } from "@/data"
import {
  coverageByRegion,
  formatRegionList,
  openQueue,
  overdueSummary,
  pluralize,
  regionsWithoutFullService,
  trainingByTier,
  requestSummary,
  withStatus,
  type StatusOverrides,
} from "@/lib/dashboard"
import CoverageChart from "@/pages/dashboard/CoverageChart"
import TrainingProgress from "@/pages/dashboard/TrainingProgress"
import PartnerTable from "@/pages/dashboard/PartnerTable"
import type { PartnerView } from "@/lib/partner-table"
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
  const [overrides, setOverrides] = useState<StatusOverrides>({})
  const [filter, setFilter] = useState<QueueFilter>("All")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [partnerView, setPartnerView] = useState<PartnerView>("All partners")
  const requestsHeading = useRef<HTMLHeadingElement>(null)
  const partnersHeading = useRef<HTMLHeadingElement>(null)
  const coverageHeading = useRef<HTMLHeadingElement>(null)
  const trainingHeading = useRef<HTMLHeadingElement>(null)
  // The last request opened, so focus can go back to its row when the panel closes.
  const lastOpenedId = useRef<string | null>(null)

  function openRequest(id: string) {
    lastOpenedId.current = id
    setSelectedId(id)
  }

  const liveRequests = useMemo(() => withStatus(requests, overrides), [overrides])
  const summary = useMemo(() => requestSummary(liveRequests, now), [liveRequests, now])
  const queue = useMemo(() => openQueue(liveRequests), [liveRequests])
  const overdue = useMemo(() => overdueSummary(partners, now), [now])

  const selected = liveRequests.find((r) => r.id === selectedId) ?? null
  const selectedPartner = selected ? (partnerById.get(selected.partnerId) ?? null) : null

  function setStatus(id: string, status: RequestStatus) {
    setOverrides((o) => ({ ...o, [id]: status }))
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
      value: summary.byStatus.New,
      context: `${summary.newToday} came in today`,
      onSelect: () => showRequests("New"),
    },
    {
      key: "overdue",
      label: "Overdue for check-in",
      value: overdue.total,
      context: TIERS.map((t) => `${overdue.byTier[t]} ${t}`).join(" · "),
      onSelect: () => {
        setPartnerView("Overdue for check-in")
        goTo(partnersHeading.current)
      },
    },
    {
      key: "waiting",
      label: "Waiting on agency",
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
      value: fullyTrained,
      context: `${fullyTrained} of ${partners.length}`,
      onSelect: () => goTo(trainingHeading.current),
    },
    {
      key: "gaps",
      label: "Regions with no Full-service partner",
      value: coverageGaps.length,
      context: coverageGaps.length ? formatRegionList(coverageGaps) : "Every region has one",
      onSelect: () => goTo(coverageHeading.current),
    },
  ]

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-6">
      <header>
        <Link
          to="/"
          className="rounded-sm text-sm text-muted-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          ← Back
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Good morning</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          <time dateTime={localDate(now)}>{dateFormat.format(now)}</time>
        </p>
        <p className="mt-3 tabular-nums">
          {pluralize(summary.newToday, "new request")} today · {waiting} waiting on the agency
        </p>
      </header>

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

      <PartnerTable
        ref={partnersHeading}
        now={now}
        view={partnerView}
        onViewChange={setPartnerView}
      />

      <RequestSheet
        request={selected}
        partner={selectedPartner}
        onOpenChange={(open) => !open && setSelectedId(null)}
        onSetStatus={setStatus}
        onReturnFocus={() => {
          // The row may have left the current filter after a status change; fall back to the heading.
          const id = lastOpenedId.current
          const button = id ? document.getElementById(requestButtonId(id)) : null
          ;(button ?? requestsHeading.current)?.focus()
        }}
        now={now}
      />
    </main>
  )
}
