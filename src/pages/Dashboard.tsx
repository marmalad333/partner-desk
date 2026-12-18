import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { requests } from "@/data"
import { pluralize, requestSummary, withStatus, type StatusOverrides } from "@/lib/dashboard"
import PartnerTable from "@/pages/dashboard/PartnerTable"

const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
})

/** YYYY-MM-DD in local time (toISOString would use UTC). */
const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

export default function Dashboard() {
  // "Now" is fixed for the life of the page so relative dates don't shift between renders.
  const [now] = useState(() => new Date())
  const [overrides] = useState<StatusOverrides>({})

  const liveRequests = useMemo(() => withStatus(requests, overrides), [overrides])
  const summary = useMemo(() => requestSummary(liveRequests, now), [liveRequests, now])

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
        <p className="mt-3 tabular-nums" aria-live="polite">
          {pluralize(summary.newToday, "new request")} today ·{" "}
          {summary.byStatus["Waiting on agency"]} waiting on the agency
        </p>
      </header>

      <PartnerTable now={now} />
    </main>
  )
}
