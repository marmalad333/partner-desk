import { useMemo, useState } from "react"
import { BarChart3, Hourglass, Trophy } from "lucide-react"
import { currentUser } from "@/data"
import PageHeader from "@/components/app/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { summarizeWeek, type WeekScope } from "@/lib/this-week"
import { formatRange } from "@/lib/weeks"
import { ProfileCard } from "@/pages/partners/PartnerProfile"
import ActivityByType from "@/pages/week/ActivityByType"
import { WaitingList, WinsList } from "@/pages/week/WeekLists"
import { useCrm } from "@/state/crm"

export default function ThisWeek() {
  const [now] = useState(() => new Date())
  const crm = useCrm()
  const [scope, setScope] = useState<WeekScope>("you")
  const week = useMemo(
    () =>
      summarizeWeek(
        {
          partnerById: crm.partnerById,
          requests: crm.requests,
          activity: crm.allActivity,
          events: crm.events,
          prospects: crm.prospects,
          tickets: crm.tickets,
        },
        scope,
        now,
      ),
    [crm.partnerById, crm.requests, crm.allActivity, crm.events, crm.prospects, crm.tickets, scope, now],
  )

  const stats = [
    { label: "Requests opened", value: week.opened.length },
    { label: "Requests closed", value: week.closed.length },
    { label: "Activity logged", value: week.activity.length },
    { label: "Trainings assigned", value: week.trainings.length },
    { label: "Events held", value: week.eventsHeld.length },
    { label: "Pipeline moves", value: week.moves.length },
  ]
  const who = scope === "you" ? `${currentUser.name}, Regions 2–4` : "Whole team, all regions"

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader title="This week">
          <p className="text-muted-foreground tabular-nums">
            {formatRange(week.start, now)} · Last 7 days, including today · {who}
          </p>
        </PageHeader>
        <ToggleGroup
          type="single"
          variant="outline"
          value={scope}
          onValueChange={(v) => v && setScope(v as WeekScope)}
          aria-label="Whose week"
        >
          <ToggleGroupItem value="you" className="px-3">
            You
          </ToggleGroupItem>
          <ToggleGroupItem value="team" className="px-3">
            Whole team
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <section aria-label="Week at a glance">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {stats.map((s) => (
            <li key={s.label} className="flex">
              <Card className="flex-1 py-4">
                <CardContent className="px-4">
                  {/* Label first in the markup, number shown on top. */}
                  <dl className="flex flex-col-reverse gap-1">
                    <dt className="text-muted-foreground">{s.label}</dt>
                    <dd className="text-3xl font-semibold tabular-nums">{s.value}</dd>
                  </dl>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ProfileCard id="wins-heading" icon={Trophy} title={`Wins (${week.wins.length})`}>
          <WinsList wins={week.wins} now={now} />
        </ProfileCard>
        <div className="flex min-w-0 flex-col gap-6">
          <ProfileCard id="activity-type-heading" icon={BarChart3} title="Activity by type">
            <ActivityByType rows={week.byType} />
          </ProfileCard>
          <ProfileCard id="waiting-heading" icon={Hourglass} title={`Still waiting on (${week.waiting.length})`}>
            <WaitingList items={week.waiting} now={now} />
          </ProfileCard>
        </div>
      </div>
    </>
  )
}
