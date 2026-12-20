import { useMemo, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { REQUEST_TYPES, partners, type RequestStatus, type RequestType } from "@/data"
import PageHeader from "@/components/app/PageHeader"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { openQueue } from "@/lib/dashboard"
import RequestTable, { type StatusTab } from "@/pages/requests/RequestTable"
import { useArrivalFocus } from "@/pages/requests/navigation"
import { useCrm } from "@/state/crm"

type Tab = "open" | "new" | "in-progress" | "waiting" | "closed"

const TAB_STATUS: Record<Tab, RequestStatus | "open"> = {
  open: "open",
  new: "New",
  "in-progress": "In progress",
  waiting: "Waiting on agency",
  closed: "Closed",
}
const TAB_LABEL: Record<Tab, string> = {
  open: "All open",
  new: "New",
  "in-progress": "In progress",
  waiting: "Waiting on agency",
  closed: "Closed",
}
const TABS = Object.keys(TAB_STATUS) as Tab[]
const isTab = (v: string | null): v is Tab => TABS.includes(v as Tab)
const isType = (v: string | null): v is RequestType => REQUEST_TYPES.includes(v as RequestType)

const partnerName = new Map(partners.map((p) => [p.id, p.name]))

export default function Requests() {
  const [now] = useState(() => new Date())
  const crm = useCrm()
  const queueRef = useRef<HTMLElement>(null)
  const arrival = useArrivalFocus()
  // Filters live in the URL, so they're still set when coming back from a request.
  const [params, setParams] = useSearchParams()
  const tab: Tab = isTab(params.get("status")) ? (params.get("status") as Tab) : "open"
  const type = params.get("type")
  const typeFilter: RequestType | "any" = isType(type) ? type : "any"

  function update(next: { status?: Tab; type?: string }) {
    const p = new URLSearchParams(params)
    if (next.status === "open") p.delete("status")
    else if (next.status) p.set("status", next.status)
    if (next.type === "any") p.delete("type")
    else if (next.type) p.set("type", next.type)
    setParams(p, { replace: true })
  }

  const ofType = useMemo(
    () => crm.requests.filter((r) => typeFilter === "any" || r.type === typeFilter),
    [crm.requests, typeFilter],
  )
  const open = useMemo(() => openQueue(ofType), [ofType])
  const closed = useMemo(
    () => ofType.filter((r) => r.status === "Closed").sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    [ofType],
  )
  const rowsFor = (t: Tab) =>
    t === "open" ? open : t === "closed" ? closed : open.filter((r) => r.status === TAB_STATUS[t])
  const tabs: StatusTab<Tab>[] = TABS.map((t) => ({ value: t, label: TAB_LABEL[t], count: rowsFor(t).length }))

  return (
    <>
      <PageHeader title="Requests">
        <p className="text-muted-foreground tabular-nums">{open.length} open · New first, then oldest first</p>
      </PageHeader>

      <section ref={queueRef} aria-label="Request queue" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="request-type">Type</Label>
          <Select value={typeFilter} onValueChange={(v) => update({ type: v })}>
            <SelectTrigger id="request-type" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any type</SelectItem>
              {REQUEST_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <RequestTable
          rows={rowsFor(tab)}
          tabs={tabs}
          tab={tab}
          onTabChange={(t) => update({ status: t })}
          partnerName={(id) => partnerName.get(id) ?? "Unknown partner"}
          now={now}
          emptyText={`No ${typeFilter === "any" ? "" : `${typeFilter} `}requests with this status.`}
          focusId={arrival.focusId}
          onArrivalFocus={(found) => {
            // The request moved to another tab: land on the table instead.
            if (!found) queueRef.current?.querySelector<HTMLElement>("[role=region]")?.focus()
            arrival.done()
          }}
        />
      </section>
    </>
  )
}
