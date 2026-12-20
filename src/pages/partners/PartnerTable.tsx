import { useMemo, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { TIERS } from "@/data"
import { CHECK_IN_CADENCE_DAYS } from "@/config/cadence"
import { useCrm } from "@/state/crm"
import PartnerFilterBar from "@/pages/partners/PartnerFilterBar"
import PartnerGrid from "@/pages/partners/PartnerGrid"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  NO_FILTERS,
  PARTNER_VIEW_LABELS,
  activeFilterCount,
  PARTNER_VIEW_SORT,
  PARTNER_VIEWS,
  languageOptions,
  matchesFilters,
  matchesSearch,
  rowsForView,
  type PartnerFilters,
  type PartnerRow,
  type PartnerView,
  toRows,
  viewFromParams,
} from "@/lib/partner-table"

const CADENCE_HINT = `Overdue means no contact for longer than the tier's check-in cadence: ${TIERS.map(
  (t) => `${t} ${CHECK_IN_CADENCE_DAYS[t]} days`,
).join(", ")}.`

/** What an empty view says when no search or filter is narrowing it. */
const EMPTY_VIEW: Record<PartnerView, string> = {
  all: "No partners yet.",
  overdue: "No partners are overdue for check-in.",
  requests: "No partners have open requests.",
}

export default function PartnerTable({ now }: { now: Date }) {
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<PartnerFilters>(NO_FILTERS)
  const searchRef = useRef<HTMLInputElement>(null)
  // The view lives in the URL so Today can link straight to it and Back returns to it.
  const [params, setParams] = useSearchParams()
  const view = viewFromParams(params)

  const { partners, requests } = useCrm()
  const allRows = useMemo(() => toRows(partners, now, requests), [partners, now, requests])
  const languages = useMemo(() => languageOptions(partners), [partners])
  const matching = useMemo(
    () => allRows.filter((r) => matchesSearch(r.partner, query) && matchesFilters(r.partner, filters)),
    [allRows, query, filters],
  )
  // Counts follow search and filters, so each tab's count is the number of rows it shows.
  const byView = useMemo(
    () =>
      Object.fromEntries(PARTNER_VIEWS.map((v) => [v, rowsForView(matching, v)])) as Record<PartnerView, PartnerRow[]>,
    [matching],
  )
  const visible = byView[view]
  const narrowed = query.trim() !== "" || activeFilterCount(filters) > 0

  function setView(v: PartnerView) {
    const next = new URLSearchParams(params)
    if (v === "all") next.delete("view")
    else next.set("view", v)
    setParams(next, { replace: true })
  }

  function clearAll() {
    setQuery("")
    setFilters(NO_FILTERS)
    searchRef.current?.focus()
  }

  return (
    <section aria-label="Partners" className="flex flex-col gap-4">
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
          Showing {visible.length} of {allRows.length}
        </p>
      </div>

      <PartnerFilterBar filters={filters} onChange={setFilters} languages={languages} />

      <Tabs value={view} onValueChange={(v) => setView(v as PartnerView)}>
        <TabsList aria-label="Partner views" className="flex-wrap group-data-horizontal/tabs:h-auto">
          {PARTNER_VIEWS.map((v) => (
            <TabsTrigger key={v} value={v} className="h-7 tabular-nums">
              {PARTNER_VIEW_LABELS[v]} ({byView[v].length})
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Only the active tab's panel exists; the table inside it is what the tabs filter. */}
        <TabsContent value={view} tabIndex={-1} className="flex flex-col gap-2">
          {view === "overdue" && <p className="text-sm text-muted-foreground tabular-nums">{CADENCE_HINT}</p>}
          <PartnerGrid
            // A new view starts from its own sort.
            key={view}
            rows={visible}
            label={`${PARTNER_VIEW_LABELS[view]} table`}
            showDaysOverdue={view === "overdue"}
            initialSort={PARTNER_VIEW_SORT[view]}
            empty={
              narrowed ? (
                <>
                  <p className="text-sm">
                    {query.trim()
                      ? `No partners in this view match “${query.trim()}” with these filters.`
                      : "No partners in this view match these filters."}
                  </p>
                  <Button variant="outline" size="sm" className="mt-3" onClick={clearAll}>
                    Clear search and filters
                  </Button>
                </>
              ) : (
                <p className="text-sm">{EMPTY_VIEW[view]}</p>
              )
            }
          />
        </TabsContent>
      </Tabs>
    </section>
  )
}
