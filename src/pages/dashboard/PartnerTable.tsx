import { forwardRef, useMemo, useRef, useState } from "react"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"
import { partners } from "@/data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  PARTNER_VIEWS,
  defaultSort,
  formatDaysAgo,
  matchesSearch,
  rowsInView,
  sortRows,
  toRows,
  type PartnerView,
  type SortKey,
  type SortState,
} from "@/lib/partner-table"

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Partner" },
  { key: "daysOverdue", label: "Days overdue" },
  { key: "tier", label: "Tier" },
  { key: "region", label: "Region" },
  { key: "lastContact", label: "Last contact" },
  { key: "training", label: "Training" },
  { key: "openRequests", label: "Open requests" },
  { key: "languages", label: "Languages" },
]

// Separate borders so the sticky header keeps its bottom border while scrolling.
const cellClass = "h-10 border-b px-3 text-left"

const EMPTY_LABEL: Record<PartnerView, string> = {
  "All partners": "partners",
  "Overdue for check-in": "overdue partners",
  "Open requests": "partners with open requests",
}

interface Props {
  now: Date
  view: PartnerView
  onViewChange: (view: PartnerView) => void
}

const PartnerTable = forwardRef<HTMLHeadingElement, Props>(function PartnerTable(
  { now, view, onViewChange },
  headingRef,
) {
  const [query, setQuery] = useState("")
  // Sort is remembered per view; each view starts from its default.
  const [sortByView, setSortByView] = useState<Partial<Record<PartnerView, SortState>>>({})
  const sort = sortByView[view] ?? defaultSort(view)
  const searchRef = useRef<HTMLInputElement>(null)

  const allRows = useMemo(() => toRows(partners, now), [now])
  const viewRows = useMemo(() => rowsInView(allRows, view), [allRows, view])
  const visible = useMemo(
    () => sortRows(viewRows.filter((r) => matchesSearch(r.partner, query)), sort),
    [viewRows, query, sort],
  )
  const columns = view === "Overdue for check-in" ? COLUMNS : COLUMNS.filter((c) => c.key !== "daysOverdue")

  function toggleSort(key: SortKey) {
    const next: SortState =
      sort.key === key ? { key, dir: sort.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    setSortByView((s) => ({ ...s, [view]: next }))
  }

  function changeView(next: PartnerView) {
    // Leaving a view resets its sort, so each visit starts from the default.
    setSortByView((s) => ({ ...s, [view]: undefined }))
    onViewChange(next)
  }

  function clearSearch() {
    setQuery("")
    searchRef.current?.focus()
  }

  return (
    <section aria-labelledby="all-partners-heading" className="flex flex-col gap-4">
      <h2
        id="all-partners-heading"
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 rounded-sm text-lg font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        All partners
      </h2>

      <Tabs value={view} onValueChange={(v) => changeView(v as PartnerView)} className="gap-4">
        <TabsList aria-label="Partner views" className="flex-wrap group-data-horizontal/tabs:h-auto">
          {PARTNER_VIEWS.map((v) => (
            <TabsTrigger key={v} value={v} className="h-7 tabular-nums">
              {v} ({rowsInView(allRows, v).length})
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex w-full max-w-sm flex-col gap-1.5">
            <Label htmlFor="partner-search">Search partners</Label>
            <Input
              id="partner-search"
              ref={searchRef}
              type="search"
              placeholder="Name, city, region, or contact"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("")
              }}
            />
          </div>
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            Showing {visible.length} of {viewRows.length}
          </p>
        </div>

        {/* Only the active view's panel exists; the table inside it is what the tabs switch. */}
        <TabsContent value={view} tabIndex={-1}>
          <Table
            containerProps={{
              // Focusable so keyboard users can scroll the table with arrow keys.
              tabIndex: 0,
              role: "region",
              "aria-label": `Partners table: ${view}`,
              className:
                "max-h-[70svh] overflow-auto rounded-lg border outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            }}
            className="border-separate border-spacing-0 tabular-nums"
          >
            <TableHeader className="[&_tr]:border-0">
              <TableRow className="hover:bg-transparent">
                {columns.map((col) => {
                  const active = sort.key === col.key
                  const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown
                  return (
                    <TableHead
                      key={col.key}
                      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                      className={`${cellClass} sticky top-0 z-10 bg-background`}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-2.5"
                        onClick={() => toggleSort(col.key)}
                      >
                        {col.label}
                        <Icon
                          aria-hidden="true"
                          className={active ? "text-foreground" : "text-muted-foreground"}
                        />
                      </Button>
                    </TableHead>
                  )
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={columns.length} className="border-0 px-3 py-10 text-left whitespace-normal">
                    {query.trim() ? (
                      <p className="text-sm">
                        No {EMPTY_LABEL[view]} match “{query.trim()}”.
                      </p>
                    ) : (
                      <p className="text-sm">No {EMPTY_LABEL[view]} right now.</p>
                    )}
                    {query.trim() && (
                      <Button variant="outline" size="sm" className="mt-3" onClick={clearSearch}>
                        Clear search
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                visible.map(({ partner, daysSince, daysOverdue, openRequests }) => (
                  <TableRow key={partner.id}>
                    <TableCell className={`${cellClass} font-medium`}>{partner.name}</TableCell>
                    {view === "Overdue for check-in" && (
                      <TableCell className={cellClass}>{daysOverdue === 1 ? "1 day" : `${daysOverdue} days`}</TableCell>
                    )}
                    <TableCell className={cellClass}>{partner.tier}</TableCell>
                    <TableCell className={cellClass}>Region {partner.region}</TableCell>
                    <TableCell className={cellClass}>{formatDaysAgo(daysSince)}</TableCell>
                    <TableCell className={cellClass}>{partner.trainingStatus}</TableCell>
                    <TableCell className={cellClass}>{openRequests}</TableCell>
                    <TableCell className={cellClass}>{partner.services.languages.join(", ")}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </section>
  )
})

export default PartnerTable
