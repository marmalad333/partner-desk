import { Link } from "react-router-dom"
import type { PartnerEvent } from "@/data"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { pluralize } from "@/lib/dashboard"
import { partnerHref } from "@/lib/links"
import { formatDay } from "@/lib/weeks"
import { useCrm } from "@/state/crm"

const cell = "h-10 px-2 py-0 text-left first:pl-3 last:pr-3"
const COLUMNS = ["Date", "Event", "Type", "Host", "Region", "Expected", "Status"]

export interface EventGroup {
  key: string
  /** Shown as a heading row above the group's events; omit for a single ungrouped list. */
  label?: string
  range?: string
  events: PartnerEvent[]
}

/**
 * Events as one dense table. Groups (weeks) are row groups with a heading row, so columns
 * line up across weeks.
 */
export default function EventTable({ groups, label, now }: { groups: EventGroup[]; label: string; now: Date }) {
  const { partnerById } = useCrm()
  return (
    <Table
      containerProps={{
        tabIndex: 0,
        role: "region",
        "aria-label": label,
        className:
          "overflow-x-auto rounded-lg bg-card shadow-card ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
      }}
      className="tabular-nums"
    >
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {COLUMNS.map((c) => (
            <TableHead key={c} className={`${cell} text-muted-foreground`}>
              {c}
              {c === "Expected" && <span className="sr-only"> attendance</span>}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      {groups.map((g) => (
        <TableBody key={g.key}>
          {g.label && (
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead colSpan={COLUMNS.length} scope="rowgroup" className={`${cell} text-foreground`}>
                <h3 className="flex gap-2 font-semibold">
                  {g.label}
                  <span className="font-normal text-muted-foreground">
                    {g.range} · {pluralize(g.events.length, "event")}
                  </span>
                </h3>
              </TableHead>
            </TableRow>
          )}
          {g.events.map((e) => {
            const host = partnerById.get(e.hostPartnerId)
            return (
              <TableRow key={e.id}>
                <TableCell className={cell}>
                  <time dateTime={e.date}>{formatDay(e.date, now)}</time>
                </TableCell>
                <TableCell className={`${cell} font-medium`}>{e.title}</TableCell>
                <TableCell className={cell}>{e.type}</TableCell>
                <TableCell className={cell}>
                  {host ? (
                    <Link
                      to={partnerHref(host.id)}
                      className="rounded-sm text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {host.name}
                    </Link>
                  ) : (
                    "Unknown partner"
                  )}
                </TableCell>
                <TableCell className={cell}>Region {e.region}</TableCell>
                <TableCell className={cell}>{e.expectedAttendance}</TableCell>
                <TableCell className={cell}>{e.status}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      ))}
    </Table>
  )
}
