import { useMemo, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"
import { useCrm } from "@/state/crm"
import InitialAvatar from "@/components/app/InitialAvatar"
import PartnerFilterBar from "@/pages/partners/PartnerFilterBar"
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
import {
  NO_FILTERS,
  formatDaysAgo,
  languageOptions,
  matchesFilters,
  matchesSearch,
  type PartnerFilters,
  sortRows,
  toRows,
  type SortKey,
  type SortState,
} from "@/lib/partner-table"

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Partner" },
  { key: "tier", label: "Tier" },
  { key: "region", label: "Region" },
  { key: "lastContact", label: "Last contact" },
  { key: "training", label: "Training" },
  { key: "openRequests", label: "Open requests" },
  { key: "languages", label: "Languages" },
]

// Separate borders so the sticky header keeps its bottom border while scrolling.
const cellClass = "h-10 border-b px-3 py-0 text-left"

export default function PartnerTable({ now }: { now: Date }) {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<SortState>({ key: "name", dir: "asc" })
  const [filters, setFilters] = useState<PartnerFilters>(NO_FILTERS)
  const navigate = useNavigate()
  const searchRef = useRef<HTMLInputElement>(null)

  const { partners } = useCrm()
  const allRows = useMemo(() => toRows(partners, now), [partners, now])
  const languages = useMemo(() => languageOptions(partners), [partners])
  const visible = useMemo(
    () =>
      sortRows(
        allRows.filter((r) => matchesSearch(r.partner, query) && matchesFilters(r.partner, filters)),
        sort,
      ),
    [allRows, query, filters, sort],
  )

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }))
  }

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

      <Table
        containerProps={{
          // Focusable so keyboard users can scroll the table with arrow keys.
          tabIndex: 0,
          role: "region",
          "aria-label": "Partners table",
          className:
            "max-h-[70svh] overflow-auto rounded-lg border bg-card shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        }}
        className="border-separate border-spacing-0 tabular-nums"
      >
        <TableHeader className="[&_tr]:border-0">
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((col) => {
              const active = sort.key === col.key
              const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown
              return (
                <TableHead
                  key={col.key}
                  aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                  className={`${cellClass} sticky top-0 z-10 bg-card`}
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
              <TableCell colSpan={COLUMNS.length} className="border-0 px-3 py-10 text-left whitespace-normal">
                <p className="text-sm">
                  {query.trim() ? `No partners match “${query.trim()}” with these filters.` : "No partners match these filters."}
                </p>
                <Button variant="outline" size="sm" className="mt-3" onClick={clearAll}>
                  Clear search and filters
                </Button>
              </TableCell>
            </TableRow>
          ) : (
            visible.map(({ partner, daysSince, openRequests }) => (
              <TableRow
                key={partner.id}
                // Mouse convenience; keyboard users use the name link (one tab stop per row).
                onClick={(e) => {
                  if (!(e.target as HTMLElement).closest("a")) navigate(`/partners/${partner.id}`)
                }}
                className="cursor-pointer"
              >
                <TableCell className={`${cellClass} font-medium`}>
                  <Link
                    to={`/partners/${partner.id}`}
                    className="flex w-fit items-center gap-2 rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <InitialAvatar name={partner.name} />
                    {partner.name}
                  </Link>
                </TableCell>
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
    </section>
  )
}
