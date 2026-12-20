import { useMemo, useState } from "react"
import { toast } from "sonner"
import { trainingModules, type Partner, type PartnerRequest, type TrainingModule } from "@/data"
import SidePanel from "@/components/app/SidePanel"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { pluralize } from "@/lib/dashboard"
import { recommendModules } from "@/lib/training-match"
import { useCrm } from "@/state/crm"

interface Props {
  partner: Partner
  request: PartnerRequest
  open: boolean
  onOpenChange: (open: boolean) => void
}

const tierList = (m: TrainingModule) => m.tiers.join(" and ")

export default function AssignTrainingForRequestPanel({ partner, request, open, onOpenChange }: Props) {
  const crm = useCrm()
  const assigned = crm.assignedModulesFor(partner.id)
  const recommended = useMemo(
    () => recommendModules(request.questions ?? [], trainingModules),
    [request.questions],
  )
  const recommendedIds = new Set(recommended.map((r) => r.module.id))
  const others = trainingModules.filter(
    (m) => !recommendedIds.has(m.id) && (m.tiers.includes(partner.tier) || assigned.includes(m.id)),
  )
  // Recommended modules start checked, along with anything already assigned.
  const [selected, setSelected] = useState<string[]>(() => [...new Set([...assigned, ...recommendedIds])])

  const toggle = (id: string, on: boolean) =>
    setSelected((s) => (on ? [...s, id] : s.filter((m) => m !== id)))

  function submit() {
    const { added, removed } = crm.assignModules(partner.id, selected, request.id)
    if (added.length === 0 && removed.length === 0) toast("No changes to training")
    else
      toast.success("Training assigned", {
        description: [
          added.length && `Assigned ${pluralize(added.length, "module")} to ${partner.name}.`,
          removed.length && `Removed ${pluralize(removed.length, "module")}.`,
        ]
          .filter(Boolean)
          .join(" "),
      })
    return true
  }

  const row = (m: TrainingModule, note: string[]) => (
    <div key={m.id} className="flex items-start gap-3">
      <Checkbox
        id={`req-module-${m.id}`}
        className="mt-0.5"
        checked={selected.includes(m.id)}
        onCheckedChange={(c) => toggle(m.id, c === true)}
        aria-describedby={`req-module-${m.id}-desc`}
      />
      <div className="flex flex-col gap-0.5">
        <Label htmlFor={`req-module-${m.id}`}>{m.title}</Label>
        <div id={`req-module-${m.id}-desc`} className="flex flex-col gap-0.5 text-muted-foreground">
          <p className="tabular-nums">{m.minutes} min</p>
          {note.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title="Assign training"
      description={`${partner.name} · ${partner.tier}`}
      submitLabel="Assign selected"
      onSubmit={submit}
    >
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-medium">Recommended for their questions</legend>
        {recommended.length === 0 && (
          <p className="text-muted-foreground">
            No module matches these questions. Pick from the list below.
          </p>
        )}
        {recommended.map(({ module: m, questions }) =>
          row(m, [
            `Answers: ${questions.map((q) => `“${q}”`).join(" ")}`,
            ...(m.tiers.includes(partner.tier) ? [] : [`Written for ${tierList(m)} partners.`]),
            ...(assigned.includes(m.id) ? ["Already assigned."] : []),
          ]),
        )}
      </fieldset>
      {others.length > 0 && (
        // The border sits on a wrapper: a fieldset's legend would break through it.
        <div className="border-t pt-4">
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 font-medium">Other modules for {partner.tier} partners</legend>
            {others.map((m) =>
              row(m, [m.topics.join(", "), ...(assigned.includes(m.id) ? ["Already assigned."] : [])]),
            )}
          </fieldset>
        </div>
      )}
    </SidePanel>
  )
}
