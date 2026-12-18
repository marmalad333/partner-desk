import { forwardRef } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { TierTraining } from "@/lib/dashboard"

const percent = (n: number, of: number) => (of === 0 ? 0 : Math.round((n / of) * 100))

const TrainingProgress = forwardRef<HTMLHeadingElement, { training: TierTraining[] }>(
  function TrainingProgress({ training }, headingRef) {
    return (
      <Card>
        <section aria-labelledby="training-heading" className="flex flex-col gap-3">
          <CardHeader>
            <h2
              id="training-heading"
              ref={headingRef}
              tabIndex={-1}
              className="scroll-mt-4 rounded-sm text-base font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Training progress by tier
            </h2>
            <p className="text-sm text-muted-foreground">Partners with training complete</p>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-4">
              {training.map(({ tier, total, complete, inProgress }) => {
                const pct = percent(complete, total)
                const labelId = `training-${tier}`
                const summary = `${complete} of ${total} trained (${pct}%)`
                return (
                  <li key={tier} className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm tabular-nums">
                      <span id={labelId} className="font-medium">{tier}</span>
                      <span>{summary}</span>
                    </div>
                    <Progress
                      value={pct}
                      aria-labelledby={labelId}
                      aria-valuetext={summary}
                      className="h-2"
                    />
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {inProgress} in progress · {total - complete - inProgress} not started
                    </p>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </section>
      </Card>
    )
  },
)

export default TrainingProgress
