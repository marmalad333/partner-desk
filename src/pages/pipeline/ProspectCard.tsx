import { forwardRef } from "react"
import { ChevronDown } from "lucide-react"
import { PIPELINE_STAGES, staffById, type PipelineStage, type Prospect } from "@/data"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatDay } from "@/lib/weeks"

const INTRO_STAGES: readonly PipelineStage[] = ["New inquiry", "Intro scheduled"]

interface Props {
  prospect: Prospect
  now: Date
  onMove: (stage: PipelineStage) => void
  onScheduleIntro: () => void
}

/**
 * One prospect on the board. "Move to…" is a menu, so moving a card never needs dragging.
 * The ref is on the Move button, so focus can follow the card to its new column.
 */
const ProspectCard = forwardRef<HTMLButtonElement, Props>(function ProspectCard(
  { prospect: p, now, onMove, onScheduleIntro },
  moveRef,
) {
  const titleId = `prospect-${p.id}`
  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-2 rounded-lg bg-card p-3 shadow-card ring-1 ring-border"
    >
      <div className="flex flex-col gap-0.5">
        <h3 id={titleId} className="font-semibold text-pretty">
          {p.orgName}
        </h3>
        <p className="text-muted-foreground">
          {p.likelyTier} · {p.city}, Region {p.region}
        </p>
      </div>
      <dl className="flex flex-col gap-1">
        <div>
          <dt className="sr-only">Contact</dt>
          <dd>{p.contact.name}</dd>
        </div>
        <div>
          <dt className="inline text-muted-foreground">Source: </dt>
          <dd className="inline">{p.source}</dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-muted-foreground">Next step</dt>
          <dd className="text-pretty">
            {p.nextStep}
            <span className="block tabular-nums">
              <time dateTime={p.nextStepDate}>{formatDay(p.nextStepDate, now)}</time>
            </span>
          </dd>
        </div>
        <div>
          <dt className="inline text-muted-foreground">Owner: </dt>
          <dd className="inline">{staffById.get(p.owner)?.name ?? "Unassigned"}</dd>
        </div>
      </dl>
      <div className="mt-1 flex flex-wrap gap-2">
        {/* Not modal: the rest of the page stays available to screen readers while it's open. */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button ref={moveRef} variant="outline" size="sm" aria-label={`Move ${p.orgName} to another stage`}>
              Move to…
              <ChevronDown aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Move to stage</DropdownMenuLabel>
            {PIPELINE_STAGES.map((s) => (
              <DropdownMenuItem key={s} disabled={s === p.stage} onSelect={() => onMove(s)}>
                {s}
                {s === p.stage && <span className="ml-auto text-xs text-muted-foreground">Current</span>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Only before the intro has happened; on Intro scheduled it reschedules. */}
        {INTRO_STAGES.includes(p.stage) && (
          <Button
            variant="outline"
            size="sm"
            aria-haspopup="dialog"
            aria-label={`Schedule intro meeting with ${p.orgName}`}
            data-intro-for={p.id}
            onClick={onScheduleIntro}
          >
            Schedule intro
          </Button>
        )}
      </div>
    </article>
  )
})

export default ProspectCard
