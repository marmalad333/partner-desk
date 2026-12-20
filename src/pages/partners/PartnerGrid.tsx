import { useMemo, useState, type ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"
import InitialAvatar from "@/components/app/InitialAvatar"
import TierBadge from "@/components/app/TierBadge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDaysAgo, sortRows, type PartnerRow, type SortKey, type SortState } from "@/lib/partner-table"
import StatusPill from "@/components/app/StatusPill"

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Partner" },
  { key: "tier", label: "Tier" },
  { key: "region", label: "Region" },
  { key: "lastContact", label: "Last contact" },
  { key: "daysOverdue", label: "Days overdue" },
  { key: "training", label: "Training" },
  { key: "openRequests", label: "Open requests" },
  { key: "languages", label: "Languages" },
]

// Separate borders so the sticky header keeps its bottom border while scrolling.
const cellClass = "h-10 border-b px-3 py-0 text-left"

interface Props {
  rows: PartnerRow[]
  label: string
  /** Shown in place of rows when there are none. */
  empty: ReactNode
  /** Height classes for the scroll container. */
  heightClass?: string
  /** Adds the Days overdue column (the overdue view on /partners). */
  showDaysOverdue?: boolean
  /** Starting sort; defaults to name A–Z. */
  initialSort?: SortState
}

/** The sortable partners table, used on /partners and in the map's List view. */
export default function PartnerGrid({
  rows,
  label,
  empty,
  heightClass = "max-h-[70svh]",
  showDaysOverdue = false,
  initialSort = { key: "name", dir: "asc" },
}: Props) {
  const [sort, setSort] = useState<SortState>(initialSort)
  const columns = showDaysOverdue ? COLUMNS : COLUMNS.filter((c) => c.key !== "daysOverdue")
  const navigate = useNavigate()
  const visible = useMemo(() => sortRows(rows, sort), [rows, sort])

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }))
  }

  return (
    <Table
      containerProps={{
        // Focusable so keyboard users can scroll the table with arrow keys.
        tabIndex: 0,
        role: "region",
        "aria-label": label,
        className: `${heightClass} overflow-auto rounded-lg border bg-card shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring/75`,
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
                className={`${cellClass} sticky top-0 z-10 bg-card`}
              >
                <Button variant="ghost" size="sm" className="-ml-2.5" onClick={() => toggleSort(col.key)}>
                  {col.label}
                  <Icon aria-hidden="true" className={active ? "text-foreground" : "text-muted-foreground"} />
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
              {empty}
            </TableCell>
          </TableRow>
        ) : (
          visible.map(({ partner, daysSince, daysOverdue, openRequests }) => (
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
                  className="flex w-fit items-center gap-2 rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/75"
                >
                  <InitialAvatar name={partner.name} />
                  {partner.name}
                </Link>
              </TableCell>
              <TableCell className={cellClass}>
                <TierBadge tier={partner.tier} />
              </TableCell>
              <TableCell className={cellClass}>Region {partner.region}</TableCell>
              <TableCell className={cellClass}>{formatDaysAgo(daysSince)}</TableCell>
              {showDaysOverdue && <TableCell className={cellClass}>{daysOverdue}</TableCell>}
              <TableCell className={cellClass}>
                <StatusPill status={partner.trainingStatus} />
              </TableCell>
              <TableCell className={cellClass}>{openRequests}</TableCell>
              <TableCell className={cellClass}>{partner.services.languages.join(", ")}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}
