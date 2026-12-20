import type { ActivityType } from "@/data"

const LABEL: Record<ActivityType, string> = {
  call: "Calls",
  email: "Emails",
  meeting: "Meetings",
  "training assigned": "Trainings assigned",
  event: "Events attended",
  "request update": "Request updates",
}

/**
 * One series, so one hue (primary) and no legend. It's a real table, so screen readers get the
 * numbers directly; the bars are decoration beside the value, which is always written out.
 */
export default function ActivityByType({ rows }: { rows: { type: ActivityType; count: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <table className="w-full tabular-nums">
      <caption className="sr-only">Activity logged in the last 7 days, by type</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Type</th>
          <th scope="col">Entries</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ type, count }) => (
          <tr key={type} className="h-9">
            <th scope="row" className="w-40 pr-3 text-left font-normal whitespace-nowrap">
              {LABEL[type]}
            </th>
            <td>
              <div className="flex items-center gap-2">
                <div aria-hidden="true" className="h-3 flex-1">
                  {count > 0 && (
                    <div className="h-full rounded-r-sm bg-primary" style={{ width: `${(count / max) * 100}%` }} />
                  )}
                </div>
                <span className="w-6 text-left">{count}</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
