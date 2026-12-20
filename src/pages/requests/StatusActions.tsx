import { toast } from "sonner"
import type { PartnerRequest, RequestStatus } from "@/data"
import { Button } from "@/components/ui/button"
import { useCrm } from "@/state/crm"

const ACTIONS: { status: RequestStatus; label: string }[] = [
  { status: "In progress", label: "Mark in progress" },
  { status: "Waiting on agency", label: "Waiting on agency" },
  { status: "Closed", label: "Close" },
]

/**
 * Status buttons. The one matching the current status is aria-disabled (not disabled), so
 * focus stays on it after a click instead of dropping to the page.
 */
export default function StatusActions({ request }: { request: PartnerRequest }) {
  const crm = useCrm()
  return (
    <div role="group" aria-label="Request status" className="flex flex-wrap gap-2">
      {ACTIONS.map(({ status, label }) => {
        const current = request.status === status
        return (
          <Button
            key={status}
            variant="outline"
            aria-disabled={current}
            className="aria-disabled:opacity-50"
            onClick={() => {
              if (current) return
              crm.setRequestStatus(request.id, status)
              toast.success(`Status: ${status}`, { description: "Logged on the partner's activity." })
            }}
          >
            {label}
            {current && <span className="sr-only"> (current status)</span>}
          </Button>
        )
      })}
    </div>
  )
}
