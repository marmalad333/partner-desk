import { useState } from "react"
import { toast } from "sonner"
import type { Partner } from "@/data"
import { localDate } from "@/data/dates"
import FormField from "@/components/app/FormField"
import { focusFirstInvalid } from "@/lib/forms"
import SidePanel from "@/components/app/SidePanel"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { LOGGABLE_TYPES, useCrm, type LoggableType } from "@/state/crm"

const TYPE_LABEL: Record<LoggableType, string> = { call: "Call", email: "Email", meeting: "Meeting", event: "Event" }

interface Props {
  partner: Partner
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Pre-fill the form, e.g. "Log call" on a request. */
  initial?: { type?: LoggableType; summary?: string }
  /** Ties the entry to a request. */
  requestId?: string
  title?: string
}

export default function LogActivityPanel({
  partner,
  open,
  onOpenChange,
  initial,
  requestId,
  title = "Log activity",
}: Props) {
  const crm = useCrm()
  const [today] = useState(() => localDate(new Date()))
  const [type, setType] = useState<LoggableType>(initial?.type ?? "call")
  const [date, setDate] = useState(today)
  const [summary, setSummary] = useState(initial?.summary ?? "")
  const [errors, setErrors] = useState<{ date?: string; summary?: string }>({})

  function submit() {
    const next: typeof errors = {}
    if (!date) next.date = "Enter the date it happened."
    else if (date > today) next.date = "The date can't be in the future."
    if (!summary.trim()) next.summary = "Write a short summary of what happened."
    setErrors(next)
    if (Object.keys(next).length) {
      focusFirstInvalid()
      return false
    }
    const before = partner.lastContactAt
    const entry = crm.logActivity(partner.id, { type, date, summary, requestId })
    toast.success(`${TYPE_LABEL[type]} logged`, {
      description:
        entry.at > before ? "Last contact updated." : "Last contact unchanged: a more recent contact is already logged.",
    })
    return true
  }

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={partner.name}
      submitLabel="Save activity"
      onSubmit={submit}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="activity-type">Type</Label>
        <Select value={type} onValueChange={(v) => setType(v as LoggableType)}>
          <SelectTrigger id="activity-type" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LOGGABLE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {TYPE_LABEL[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <FormField id="activity-date" label="Date" error={errors.date}>
        <Input type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </FormField>
      <FormField id="activity-summary" label="Summary" hint="What was discussed or done." error={errors.summary}>
        <Textarea rows={4} maxLength={500} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </FormField>
    </SidePanel>
  )
}
