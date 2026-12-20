import { useState } from "react"
import { toast } from "sonner"
import type { Prospect } from "@/data"
import { localDate } from "@/data/dates"
import FormField from "@/components/app/FormField"
import SidePanel from "@/components/app/SidePanel"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { focusFirstInvalid } from "@/lib/forms"
import { formatDay } from "@/lib/weeks"
import { INTRO_FORMATS, useCrm, type IntroFormat } from "@/state/crm"

interface Props {
  prospect: Prospect
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Focus target on close if the card moved columns and its button was redrawn. */
  fallbackFocus?: () => HTMLElement | null | undefined
}

export default function ScheduleIntroPanel({ prospect, open, onOpenChange, fallbackFocus }: Props) {
  const crm = useCrm()
  const [now] = useState(() => new Date())
  const today = localDate(now)
  const [date, setDate] = useState("")
  const [time, setTime] = useState("10:00")
  const [format, setFormat] = useState<IntroFormat>("Video")
  const [errors, setErrors] = useState<{ date?: string; time?: string }>({})
  const advances = prospect.stage === "New inquiry"

  function submit() {
    const next: typeof errors = {}
    if (!date) next.date = "Choose the date of the meeting."
    else if (date < today) next.date = "The date can't be in the past."
    if (!time) next.time = "Choose a start time."
    setErrors(next)
    if (Object.keys(next).length) {
      focusFirstInvalid()
      return false
    }
    crm.scheduleIntro(prospect.id, { date, time, format })
    const clock = new Date(`2000-01-01T${time}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    toast.success("Intro meeting scheduled", {
      description: `${format} intro with ${prospect.orgName}, ${formatDay(date, now)} at ${clock}.${
        advances ? " Moved to Intro scheduled." : ""
      }`,
    })
    return true
  }

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title="Schedule intro meeting"
      description={`${prospect.orgName} · ${prospect.contact.name}`}
      submitLabel="Schedule"
      onSubmit={submit}
      fallbackFocus={fallbackFocus}
    >
      <FormField id="intro-date" label="Date" error={errors.date}>
        <Input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </FormField>
      <FormField id="intro-time" label="Start time" error={errors.time}>
        <Input type="time" step={900} className="w-36" value={time} onChange={(e) => setTime(e.target.value)} />
      </FormField>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">Format</legend>
        <RadioGroup
          value={format}
          onValueChange={(v) => setFormat(v as IntroFormat)}
          className="flex flex-wrap gap-x-6 gap-y-2"
        >
          {INTRO_FORMATS.map((f) => (
            <div key={f} className="flex items-center gap-2">
              <RadioGroupItem value={f} id={`intro-format-${f}`} />
              <Label htmlFor={`intro-format-${f}`} className="font-normal">
                {f}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </fieldset>
      <p className="text-muted-foreground">
        This sets their next step and its date.
        {advances && " They'll move from New inquiry to Intro scheduled."}
      </p>
    </SidePanel>
  )
}
