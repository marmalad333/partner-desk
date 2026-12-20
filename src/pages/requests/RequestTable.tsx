import { useEffect, type ReactNode } from "react"
import { Link } from "react-router-dom"
import type { PartnerRequest } from "@/data"
import { calendarDaysBetween } from "@/data/dates"
import InitialAvatar from "@/components/app/InitialAvatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDaysAgo } from "@/lib/partner-table"
import { requestHref } from "@/lib/links"
import { requestLinkId, useOpenRequest } from "@/pages/requests/navigation"
import StatusPill from "@/components/app/StatusPill"

const cellClass = "h-10 border-b px-3 py-0 text-left"

const fullDate = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

export interface StatusTab<T extends string> {
  value: T
  label: string
  count: number
}

interface Props<T extends string> {
  /** Rows for the selected tab, already sorted. */
  rows: PartnerRequest[]
  tabs: StatusTab<T>[]
  tab: T
  onTabChange: (tab: T) => void
  partnerName: (id: string) => string
  now: Date
  /** Request to focus on arrival (coming back from a request page). */
  focusId?: string | null
  /** Called after trying to focus focusId; `found` is false when the row isn't in the table. */
  onArrivalFocus?: (found: boolean) => void
  emptyText: string
  /** Wide screens: let the table fill its column (Today). */
  fill?: boolean
  /** Shown above the tabs. */
  before?: ReactNode
}

/**
 * Request queue table with status tabs. Each partner name is a link to the request page,
 * so each row is one tab stop; clicking anywhere in the row also opens it.
 */
export default function RequestTable<T extends string>({
  rows,
  tabs,
  tab,
  onTabChange,
  partnerName,
  now,
  focusId,
  onArrivalFocus,
  emptyText,
  fill,
  before,
}: Props<T>) {
  const openRequest = useOpenRequest()

  useEffect(() => {
    if (!focusId) return
    const link = document.getElementById(requestLinkId(focusId))
    link?.focus()
    link?.scrollIntoView({ block: "nearest" })
    onArrivalFocus?.(Boolean(link))
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId])

  return (
    <Tabs value={tab} onValueChange={(v) => onTabChange(v as T)} className={fill ? "lg:min-h-0 lg:flex-1" : undefined}>
      {before}
      <TabsList aria-label="Filter requests by status" className="flex-wrap group-data-horizontal/tabs:h-auto">
        {tabs.map((t) => (
          <TabsTrigger key={t.value} value={t.value} className="h-7 tabular-nums">
            {t.label} ({t.count})
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Only the active tab's panel exists; the table inside it is what the tabs filter. */}
      <TabsContent value={tab} tabIndex={-1} className="flex min-h-0 flex-col">
        <Table
          containerProps={{
            tabIndex: 0,
            role: "region",
            "aria-label": "Requests table",
            // On wide screens (fill) the table takes no height of its own (h-0) and grows to fill
            // the column, so the column beside it sets the height and both end together.
            className: `${
              fill ? "max-h-[28rem] lg:h-0 lg:max-h-none lg:min-h-80 lg:grow lg:basis-0" : "max-h-[70svh]"
            } overflow-auto rounded-lg border bg-card shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring/75`,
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
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="border-0 px-3 py-10 text-left whitespace-normal">
                  {emptyText}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => {
                const submitted = new Date(r.submittedAt)
                const name = partnerName(r.partnerId)
                return (
                  <TableRow
                    key={r.id}
                    data-request-row
                    // Mouse convenience; keyboard users use the link in the first cell.
                    onClick={(e) => {
                      if (!(e.target as HTMLElement).closest("a")) openRequest(r.id)
                    }}
                    className="cursor-pointer"
                  >
                    <TableCell className={`${cellClass} w-[40%] max-w-0 min-w-44`}>
                      <Link
                        id={requestLinkId(r.id)}
                        to={requestHref(r.id)}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                          e.preventDefault()
                          openRequest(r.id)
                        }}
                        className="flex max-w-full items-center gap-2 rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/75"
                      >
                        <InitialAvatar name={name} />
                        <span className="truncate">{name}</span>
                      </Link>
                    </TableCell>
                    <TableCell className={cellClass}>{r.type}</TableCell>
                    <TableCell className={cellClass}>
                      <time dateTime={r.submittedAt} title={fullDate.format(submitted)}>
                        {formatDaysAgo(calendarDaysBetween(submitted, now))}
                      </time>
                    </TableCell>
                    <TableCell className={cellClass}>
                      <StatusPill status={r.status} />
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TabsContent>
    </Tabs>
  )
}
