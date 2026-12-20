import { useState } from "react"
import { toast } from "sonner"
import { EVENT_TYPES, type EventStatus, type EventType } from "@/data"
import { localDate } from "@/data/dates"
import FormField from "@/components/app/FormField"
import SidePanel from "@/components/app/SidePanel"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { focusFirstInvalid } from "@/lib/forms"
import { formatDay } from "@/lib/weeks"
import HostPicker from "@/pages/events/HostPicker"
import { useCrm } from "@/state/crm"

const NEW_STATUSES = ["Planning", "Scheduled"] as const satisfies readonly EventStatus[]

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Errors = Partial<Record<"title" | "date" | "host" | "attendance", string>>

export default function AddEventPanel({ open, onOpenChange }: Props) {
  const crm = useCrm()
  const [now] = useState(() => new Date())
  const today = localDate(now)
  const [title, setTitle] = useState("")
  const [type, setType] = useState<EventType>("Pop-up clinic")
  const [date, setDate] = useState("")
  const [hostId, setHostId] = useState<string | null>(null)
  const [status, setStatus] = useState<(typeof NEW_STATUSES)[number]>("Planning")
  const [attendance, setAttendance] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const host = hostId ? crm.partnerById.get(hostId) : undefined

  function submit() {
    const next: Errors = {}
    if (!title.trim()) next.title = "Give the event a title."
    if (!date) next.date = "Choose the date of the event."
    else if (date < today) next.date = "The date can't be in the past."
    if (!host) next.host = "Choose the partner hosting the event."
    const n = Number(attendance)
    if (!attendance) next.attendance = "Enter about how many people you expect."
    else if (!Number.isInteger(n) || n < 1 || n > 1000) next.attendance = "Enter a whole number from 1 to 1,000."
    setErrors(next)
    if (Object.keys(next).length) {
      focusFirstInvalid()
      return false
    }
    const event = crm.addEvent({ title, type, date, hostPartnerId: host!.id, status, expectedAttendance: n })
    toast.success("Event added", {
      description: `${event.title}, ${formatDay(event.date, now)}, hosted by ${host!.name}.`,
    })
    return true
  }

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title="Add event"
      description="A pop-up clinic or partner forum hosted by a partner."
      submitLabel="Add event"
      onSubmit={submit}
    >
      <FormField id="event-title" label="Title" error={errors.title}>
        <Input maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
      </FormField>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="event-type">Type</Label>
        <Select value={type} onValueChange={(v) => setType(v as EventType)}>
          <SelectTrigger id="event-type" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EVENT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <FormField id="event-date" label="Date" error={errors.date}>
        <Input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </FormField>
      <FormField
        id="event-host"
        label="Host partner"
        hint={host ? `Region ${host.region}, from the host.` : "Partners with event space are listed first."}
        error={errors.host}
      >
        <HostPicker value={hostId} onChange={setHostId} />
      </FormField>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">Status</legend>
        <RadioGroup value={status} onValueChange={(v) => setStatus(v as typeof status)} className="flex gap-6">
          {NEW_STATUSES.map((s) => (
            <div key={s} className="flex items-center gap-2">
              <RadioGroupItem value={s} id={`event-status-${s}`} />
              <Label htmlFor={`event-status-${s}`} className="font-normal">
                {s}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </fieldset>
      <FormField id="event-attendance" label="Expected attendance" error={errors.attendance}>
        <Input
          type="number"
          inputMode="numeric"
          min={1}
          max={1000}
          className="w-32 tabular-nums"
          value={attendance}
          onChange={(e) => setAttendance(e.target.value)}
        />
      </FormField>
    </SidePanel>
  )
}
