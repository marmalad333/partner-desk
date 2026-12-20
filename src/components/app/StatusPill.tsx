import { CheckCircle2, Circle, CircleDashed, Hourglass, Sparkles, Ticket, type LucideIcon } from "lucide-react"
import type { RequestStatus, SupportTicket, TrainingStatus } from "@/data"
import { cn } from "@/lib/utils"

type Tone = "new" | "progress" | "waiting" | "done" | "neutral"
export type PillStatus = RequestStatus | TrainingStatus | SupportTicket["status"]

// Each status pairs a tint with an icon and its label, so color is never the only signal.
const STYLE: Record<PillStatus, { tone: Tone; icon: LucideIcon }> = {
  New: { tone: "new", icon: Sparkles },
  "In progress": { tone: "progress", icon: CircleDashed },
  "Waiting on agency": { tone: "waiting", icon: Hourglass },
  Closed: { tone: "done", icon: CheckCircle2 },
  "Not started": { tone: "neutral", icon: Circle },
  Complete: { tone: "done", icon: CheckCircle2 },
  Open: { tone: "waiting", icon: Ticket },
}

// Full class names so Tailwind finds them.
const TONE: Record<Tone, string> = {
  new: "bg-status-new text-status-new-foreground border-status-new-border",
  progress: "bg-status-progress text-status-progress-foreground border-status-progress-border",
  waiting: "bg-status-waiting text-status-waiting-foreground border-status-waiting-border",
  done: "bg-status-done text-status-done-foreground border-status-done-border",
  neutral: "bg-status-neutral text-status-neutral-foreground border-status-neutral-border",
}

/** A request, support ticket or training status. Never for tier: tier stays plain text. */
export default function StatusPill({ status, className }: { status: PillStatus; className?: string }) {
  const { tone, icon: Icon } = STYLE[status]
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-full border px-2 text-xs font-medium whitespace-nowrap",
        TONE[tone],
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {status}
    </span>
  )
}
