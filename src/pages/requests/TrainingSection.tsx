import { useState } from "react"
import { GraduationCap, MessageCircleQuestion } from "lucide-react"
import { moduleById, type Partner, type PartnerRequest } from "@/data"
import { Button } from "@/components/ui/button"
import { ProfileCard } from "@/pages/partners/PartnerProfile"
import AssignTrainingForRequestPanel from "@/pages/requests/AssignTrainingForRequestPanel"
import { useCrm } from "@/state/crm"
import StatusPill from "@/components/app/StatusPill"

export default function TrainingSection({ partner, request }: { partner: Partner; request: PartnerRequest }) {
  const crm = useCrm()
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState(0)
  const assigned = crm.assignedModulesFor(partner.id).flatMap((m) => moduleById.get(m) ?? [])

  return (
    <>
      <ProfileCard id="questions-heading" icon={MessageCircleQuestion} title="What their claimants are asking">
        <ul className="flex list-disc flex-col gap-1.5 pl-5">
          {(request.questions ?? []).map((q) => (
            <li key={q} className="text-base">
              {q}
            </li>
          ))}
        </ul>
      </ProfileCard>

      <ProfileCard
        id="training-heading"
        icon={GraduationCap}
        title="Training"
        action={
          <Button
            size="sm"
            aria-haspopup="dialog"
            onClick={() => {
              setKey((k) => k + 1)
              setOpen(true)
            }}
          >
            Assign training
          </Button>
        }
      >
        <div className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">Partner training status:</span>
            <StatusPill status={partner.trainingStatus} />
          </p>
          {assigned.length === 0 ? (
            <p className="text-muted-foreground">No modules assigned yet.</p>
          ) : (
            <div>
              <h3 className="font-medium">Assigned modules</h3>
              <ul className="mt-1 flex flex-col gap-1 tabular-nums">
                {assigned.map((m) => (
                  <li key={m.id} className="flex justify-between gap-3">
                    <span>{m.title}</span>
                    <span className="shrink-0 text-muted-foreground">{m.minutes} min</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </ProfileCard>

      <AssignTrainingForRequestPanel key={key} partner={partner} request={request} open={open} onOpenChange={setOpen} />
    </>
  )
}
