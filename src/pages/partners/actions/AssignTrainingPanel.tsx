import { useState } from "react"
import { toast } from "sonner"
import { trainingModules, type Partner } from "@/data"
import SidePanel from "@/components/app/SidePanel"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { pluralize } from "@/lib/dashboard"
import { useCrm } from "@/state/crm"

interface Props {
  partner: Partner
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function AssignTrainingPanel({ partner, open, onOpenChange }: Props) {
  const crm = useCrm()
  const assigned = crm.assignedModulesFor(partner.id)
  const [selected, setSelected] = useState<string[]>(assigned)
  // Modules meant for this tier, plus any already assigned from outside it.
  const modules = trainingModules.filter((m) => m.tiers.includes(partner.tier) || assigned.includes(m.id))

  function toggle(id: string, on: boolean) {
    setSelected((s) => (on ? [...s, id] : s.filter((m) => m !== id)))
  }

  function submit() {
    const { added, removed } = crm.assignModules(partner.id, selected)
    if (added.length === 0 && removed.length === 0) toast("No changes to training")
    else
      toast.success("Training updated", {
        description: [
          added.length && `Assigned ${pluralize(added.length, "module")}.`,
          removed.length && `Removed ${pluralize(removed.length, "module")}.`,
        ]
          .filter(Boolean)
          .join(" "),
      })
    return true
  }

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title="Assign training"
      description={`${partner.name} · ${partner.tier}`}
      submitLabel="Save training"
      onSubmit={submit}
    >
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-medium">Modules for {partner.tier} partners</legend>
        {modules.map((m) => (
          <div key={m.id} className="flex items-start gap-3">
            <Checkbox
              id={`module-${m.id}`}
              className="mt-0.5"
              checked={selected.includes(m.id)}
              onCheckedChange={(c) => toggle(m.id, c === true)}
              aria-describedby={`module-${m.id}-desc`}
            />
            <div className="flex flex-col gap-0.5">
              <Label htmlFor={`module-${m.id}`}>{m.title}</Label>
              <p id={`module-${m.id}-desc`} className="text-muted-foreground tabular-nums">
                {m.minutes} min · {m.topics.join(", ")}
              </p>
            </div>
          </div>
        ))}
      </fieldset>
    </SidePanel>
  )
}
