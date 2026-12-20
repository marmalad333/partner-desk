import { useMemo, useRef, useState } from "react"
import { useCrm } from "@/state/crm"
import PartnerFilterBar from "@/pages/partners/PartnerFilterBar"
import PartnerGrid from "@/pages/partners/PartnerGrid"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  NO_FILTERS,
  languageOptions,
  matchesFilters,
  matchesSearch,
  type PartnerFilters,
  toRows,
} from "@/lib/partner-table"

export default function PartnerTable({ now }: { now: Date }) {
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<PartnerFilters>(NO_FILTERS)
  const searchRef = useRef<HTMLInputElement>(null)

  const { partners } = useCrm()
  const allRows = useMemo(() => toRows(partners, now), [partners, now])
  const languages = useMemo(() => languageOptions(partners), [partners])
  const visible = useMemo(
    () => allRows.filter((r) => matchesSearch(r.partner, query) && matchesFilters(r.partner, filters)),
    [allRows, query, filters],
  )

  function clearAll() {
    setQuery("")
    setFilters(NO_FILTERS)
    searchRef.current?.focus()
  }

  return (
    <section aria-label="All partners" className="flex flex-col gap-4">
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

      <PartnerGrid
        rows={visible}
        label="Partners table"
        empty={
          <>
            <p className="text-sm">
              {query.trim() ? `No partners match “${query.trim()}” with these filters.` : "No partners match these filters."}
            </p>
            <Button variant="outline" size="sm" className="mt-3" onClick={clearAll}>
              Clear search and filters
            </Button>
          </>
        }
      />
    </section>
  )
}
