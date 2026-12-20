import { useEffect, useMemo, useRef, useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { PIPELINE_STAGES, type PipelineStage } from "@/data"
import PageHeader from "@/components/app/PageHeader"
import { Button } from "@/components/ui/button"
import { pluralize } from "@/lib/dashboard"
import AddProspectPanel from "@/pages/pipeline/AddProspectPanel"
import ProspectCard from "@/pages/pipeline/ProspectCard"
import ScheduleIntroPanel from "@/pages/pipeline/ScheduleIntroPanel"
import { useCrm } from "@/state/crm"

export default function Pipeline() {
  const [now] = useState(() => new Date())
  const crm = useCrm()
  const [addOpen, setAddOpen] = useState(false)
  const [addKey, setAddKey] = useState(0)
  const [introFor, setIntroFor] = useState<string | null>(null)
  const [introOpen, setIntroOpen] = useState(false)
  const moveButtons = useRef(new Map<string, HTMLButtonElement>())
  // After a move the card remounts in its new column; focus its Move button there.
  const focusAfterMove = useRef<string | null>(null)
  const [introKey, setIntroKey] = useState(0)

  const columns = useMemo(
    () =>
      PIPELINE_STAGES.map((stage) => ({
        stage,
        cards: crm.prospects
          .filter((p) => p.stage === stage)
          .sort((a, b) => a.nextStepDate.localeCompare(b.nextStepDate) || a.orgName.localeCompare(b.orgName)),
      })),
    [crm.prospects],
  )
  const introProspect = introFor ? crm.prospects.find((p) => p.id === introFor) : undefined

  useEffect(() => {
    if (!focusAfterMove.current) return
    moveButtons.current.get(focusAfterMove.current)?.focus()
    focusAfterMove.current = null
  }, [crm.prospects])

  function move(id: string, stage: PipelineStage) {
    const p = crm.prospects.find((x) => x.id === id)
    if (!p) return
    crm.moveProspect(id, stage)
    focusAfterMove.current = id
    toast.success(`Moved to ${stage}`, { description: `${p.orgName}, from ${p.stage}.` })
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader title="Pipeline">
          <p className="text-muted-foreground tabular-nums">
            {pluralize(crm.prospects.length, "prospect")} on the way to becoming partners
          </p>
        </PageHeader>
        <Button
          aria-haspopup="dialog"
          onClick={() => {
            setAddKey((k) => k + 1)
            setAddOpen(true)
          }}
        >
          <Plus aria-hidden="true" />
          Add prospect
        </Button>
      </div>

      {/* Scrolls sideways when the five columns don't fit; focusable so arrow keys can scroll it. */}
      <div
        role="region"
        aria-label="Pipeline board"
        tabIndex={0}
        className="-mx-1 overflow-x-auto rounded-lg px-1 pb-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/75"
      >
        <div className="grid grid-cols-1 gap-4 md:w-max md:grid-cols-[repeat(5,15rem)] xl:w-auto xl:grid-cols-5">
          {columns.map(({ stage, cards }) => {
            const headingId = `stage-${stage.replace(/\s+/g, "-").toLowerCase()}`
            return (
              <section
                key={stage}
                aria-labelledby={headingId}
                className="flex min-w-0 flex-col gap-3 rounded-lg bg-muted/60 p-2"
              >
                <h2 id={headingId} className="flex items-baseline justify-between gap-2 px-1 pt-1 font-semibold">
                  {stage}
                  <span className="text-sm font-normal text-muted-foreground tabular-nums">
                    {cards.length}
                    <span className="sr-only"> {cards.length === 1 ? "prospect" : "prospects"}</span>
                  </span>
                </h2>
                {cards.length === 0 ? (
                  <p className="px-1 pb-2 text-muted-foreground">No prospects in this stage.</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {cards.map((p) => (
                      <li key={p.id}>
                        <ProspectCard
                          ref={(el) => {
                            if (el) moveButtons.current.set(p.id, el)
                            else moveButtons.current.delete(p.id)
                          }}
                          prospect={p}
                          now={now}
                          onMove={(s) => move(p.id, s)}
                          onScheduleIntro={() => {
                            setIntroFor(p.id)
                            setIntroKey((k) => k + 1)
                            setIntroOpen(true)
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )
          })}
        </div>
      </div>

      <AddProspectPanel key={addKey} open={addOpen} onOpenChange={setAddOpen} />
      {introProspect && (
        <ScheduleIntroPanel
          key={introKey}
          prospect={introProspect}
          open={introOpen}
          onOpenChange={setIntroOpen}
          fallbackFocus={() => document.querySelector<HTMLElement>(`[data-intro-for="${introProspect.id}"]`)}
        />
      )}
    </>
  )
}
