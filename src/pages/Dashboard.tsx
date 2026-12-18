import { useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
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
import {
  formatDaysAgo,
  matchesSearch,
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
const cellClass = "h-10 border-b px-3 text-left"

export default function Dashboard() {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<SortState>({ key: "name", dir: "asc" })
  const searchRef = useRef<HTMLInputElement>(null)

  // "Now" is fixed for the life of the page so relative dates don't shift between renders.
  const [now] = useState(() => new Date())
  const allRows = useMemo(() => toRows(partners, now), [now])
  const visible = useMemo(
    () => sortRows(allRows.filter((r) => matchesSearch(r.partner, query)), sort),
    [allRows, query, sort],
  )

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }))
  }

  function clearSearch() {
    setQuery("")
    searchRef.current?.focus()
  }

  return (
    <main className="mx-auto flex h-svh max-w-6xl flex-col gap-4 px-4 py-6">
      <div>
        <Link
          to="/"
          className="rounded-sm text-sm text-muted-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          ← Back
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Partners</h1>
      </div>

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

      <Table
        containerProps={{
          // Focusable so keyboard users can scroll the table with arrow keys.
          tabIndex: 0,
          role: "region",
          "aria-label": "Partners table",
          className:
            "min-h-0 flex-1 overflow-auto rounded-lg border outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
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
              <TableCell colSpan={COLUMNS.length} className="border-0 px-3 py-10 text-left whitespace-normal">
                <p className="text-sm">No partners match “{query.trim()}”.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={clearSearch}>
                  Clear search
                </Button>
              </TableCell>
            </TableRow>
          ) : (
            visible.map(({ partner, daysSince, openRequests }) => (
              <TableRow key={partner.id}>
                <TableCell className={`${cellClass} font-medium`}>{partner.name}</TableCell>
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
    </main>
  )
}
