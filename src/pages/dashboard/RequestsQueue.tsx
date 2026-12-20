import { Inbox } from "lucide-react"
import InitialAvatar from "@/components/app/InitialAvatar"
import SectionHeading from "@/components/app/SectionHeading"
import { forwardRef } from "react"
import type { PartnerRequest } from "@/data"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OPEN_STATUSES, type OpenStatus, type RequestSummary } from "@/lib/dashboard"
import { calendarDaysBetween } from "@/data/dates"
import { formatDaysAgo } from "@/lib/partner-table"

export type QueueFilter = "All" | OpenStatus

export const requestButtonId = (id: string) => `open-request-${id}`

const FILTERS: QueueFilter[] = ["All", ...OPEN_STATUSES]

const cellClass = "h-10 border-b px-3 py-0 text-left"

const fullDate = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

interface Props {
  queue: PartnerRequest[]
  summary: RequestSummary
  partnerName: (id: string) => string
  filter: QueueFilter
  onFilterChange: (f: QueueFilter) => void
  selectedId: string | null
  onOpen: (id: string) => void
  now: Date
}

const RequestsQueue = forwardRef<HTMLHeadingElement, Props>(function RequestsQueue(
  { queue, summary, partnerName, filter, onFilterChange, selectedId, onOpen, now },
  headingRef,
) {
  const visible = filter === "All" ? queue : queue.filter((r) => r.status === filter)
  const count = (f: QueueFilter) => (f === "All" ? summary.open : summary.byStatus[f])

  return (
    <section aria-labelledby="requests-heading" className="flex min-w-0 flex-col gap-3">
      <SectionHeading id="requests-heading" ref={headingRef} icon={Inbox}>
        Requests
      </SectionHeading>

      {/* On wide screens the table takes no height of its own (h-0) and grows to fill the
          column, so the right column sets the row height and both columns end together. */}
      <Tabs
        value={filter}
        onValueChange={(v) => onFilterChange(v as QueueFilter)}
        className="lg:min-h-0 lg:flex-1"
      >
        <TabsList aria-label="Filter requests by status" className="flex-wrap group-data-horizontal/tabs:h-auto">
          {FILTERS.map((f) => (
            <TabsTrigger key={f} value={f} className="h-7 tabular-nums">
              {f === "All" ? "All open" : f} ({count(f)})
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Only the active filter's panel exists; the table inside it is what the tabs filter. */}
        <TabsContent value={filter} tabIndex={-1} className="flex min-h-0 flex-col">
          <Table
            containerProps={{
              tabIndex: 0,
              role: "region",
              "aria-label": "Open requests table",
              className:
                "max-h-[28rem] overflow-auto rounded-lg border bg-card shadow-card lg:h-0 lg:max-h-none lg:min-h-80 lg:grow lg:basis-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            }}
            className="border-separate border-spacing-0 tabular-nums"
          >
            <TableHeader className="[&_tr]:border-0">
              <TableRow className="hover:bg-transparent">
                {["Partner", "Type", "Submitted", "Status"].map((label) => (
                  <TableHead key={label} className={`${cellClass} sticky top-0 z-10 bg-card`}>
                    {label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={4} className="border-0 px-3 py-10 text-left whitespace-normal">
                    No open requests with this status.
                  </TableCell>
                </TableRow>
              ) : (
                visible.map((r) => {
                  const submitted = new Date(r.submittedAt)
                  const selected = r.id === selectedId
                  return (
                    <TableRow
                      key={r.id}
                      data-request-row
                      data-state={selected ? "selected" : undefined}
                      // Mouse convenience; keyboard users use the partner button in the first cell.
                      onClick={() => onOpen(r.id)}
                      className="cursor-pointer"
                    >
                      <TableCell className={`${cellClass} w-[40%] max-w-0 min-w-44`}>
                        <Button
                          variant="link"
                          className="h-auto max-w-full justify-start gap-2 truncate p-0 font-medium text-foreground"
                          id={requestButtonId(r.id)}
                          aria-haspopup="dialog"
                          onClick={(e) => {
                            e.stopPropagation()
                            onOpen(r.id)
                          }}
                        >
                          <InitialAvatar name={partnerName(r.partnerId)} />
                          <span className="truncate">{partnerName(r.partnerId)}</span>
                        </Button>
                      </TableCell>
                      <TableCell className={cellClass}>{r.type}</TableCell>
                      <TableCell className={cellClass}>
                        <time dateTime={r.submittedAt} title={fullDate.format(submitted)}>
                          {formatDaysAgo(calendarDaysBetween(submitted, now))}
                        </time>
                      </TableCell>
                      <TableCell className={`${cellClass} ${r.status === "New" ? "font-semibold" : ""}`}>
                        {r.status}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </section>
  )
})

export default RequestsQueue
