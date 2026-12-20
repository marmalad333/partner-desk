import { useMemo, useState } from "react"
import { CalendarDays, History, Plus } from "lucide-react"
import { localDate } from "@/data/dates"
import PageHeader from "@/components/app/PageHeader"
import SectionHeading from "@/components/app/SectionHeading"
import { Button } from "@/components/ui/button"
import { pluralize } from "@/lib/dashboard"
import { groupByWeek } from "@/lib/weeks"
import AddEventPanel from "@/pages/events/AddEventPanel"
import EventTable from "@/pages/events/EventTable"
import { useCrm } from "@/state/crm"

export default function Events() {
  const [now] = useState(() => new Date())
  const today = localDate(now)
  const { events } = useCrm()
  const [panelOpen, setPanelOpen] = useState(false)
  const [panelKey, setPanelKey] = useState(0)

  const upcoming = useMemo(() => events.filter((e) => e.date >= today), [events, today])
  const weeks = useMemo(() => groupByWeek(upcoming, (e) => e.date, now), [upcoming, now])
  const past = useMemo(
    () => events.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date)),
    [events, today],
  )

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader title="Events">
          <p className="text-muted-foreground tabular-nums">
            {pluralize(upcoming.length, "upcoming event")} · Pop-up clinics and partner forums
          </p>
        </PageHeader>
        <Button
          aria-haspopup="dialog"
          onClick={() => {
            setPanelKey((k) => k + 1)
            setPanelOpen(true)
          }}
        >
          <Plus aria-hidden="true" />
          Add event
        </Button>
      </div>

      <section aria-labelledby="upcoming-heading" className="flex flex-col gap-4">
        <SectionHeading id="upcoming-heading" icon={CalendarDays}>
          Upcoming
        </SectionHeading>
        {weeks.length === 0 && <p className="text-muted-foreground">No upcoming events.</p>}
        {weeks.length > 0 && (
          <EventTable
            groups={weeks.map((w) => ({ key: w.key, label: w.label, range: w.range, events: w.items }))}
            label="Upcoming events by week"
            now={now}
          />
        )}
      </section>

      <section aria-labelledby="past-heading" className="flex flex-col gap-4">
        <SectionHeading id="past-heading" icon={History}>
          Past
        </SectionHeading>
        {past.length === 0 ? (
          <p className="text-muted-foreground">No past events.</p>
        ) : (
          <EventTable groups={[{ key: "past", events: past }]} label="Past events, newest first" now={now} />
        )}
      </section>

      <AddEventPanel key={panelKey} open={panelOpen} onOpenChange={setPanelOpen} />
    </>
  )
}
