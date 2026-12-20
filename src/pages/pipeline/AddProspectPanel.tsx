import { useState } from "react"
import { toast } from "sonner"
import {
  PIPELINE_SOURCES,
  PIPELINE_STAGES,
  staffById,
  TIERS,
  PRS_BY_REGION,
  type PipelineSource,
  type PipelineStage,
  type Tier,
} from "@/data"
import { CITIES } from "@/data/partners"
import { localDate } from "@/data/dates"
import FormField from "@/components/app/FormField"
import SidePanel from "@/components/app/SidePanel"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  EMAIL_ERROR,
  EMAIL_HINT,
  FICTIONAL_EMAIL,
  FICTIONAL_PHONE,
  focusFirstInvalid,
  PHONE_ERROR,
  PHONE_HINT,
} from "@/lib/forms"
import { useCrm } from "@/state/crm"

const CITY_NAMES = Object.keys(CITIES).sort()

type Field = "org" | "city" | "contact" | "email" | "phone" | "nextStep" | "nextStepDate"
type Errors = Partial<Record<Field, string>>

function SelectField<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  value: T
  options: readonly T[]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export default function AddProspectPanel({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const crm = useCrm()
  const [today] = useState(() => localDate(new Date()))
  const [org, setOrg] = useState("")
  const [city, setCity] = useState("")
  const [tier, setTier] = useState<Tier>("Referral")
  const [contact, setContact] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [source, setSource] = useState<PipelineSource>("Email inquiry")
  const [stage, setStage] = useState<PipelineStage>("New inquiry")
  const [nextStep, setNextStep] = useState("")
  const [nextStepDate, setNextStepDate] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const region = city ? CITIES[city].region : undefined

  function submit() {
    const e: Errors = {}
    if (!org.trim()) e.org = "Enter the organization's name."
    if (!city) e.city = "Choose the city they're in."
    if (!contact.trim()) e.contact = "Enter who you're talking with."
    if (!email.trim()) e.email = "Enter an email address."
    else if (!FICTIONAL_EMAIL.test(email.trim())) e.email = EMAIL_ERROR
    if (!phone.trim()) e.phone = "Enter a phone number."
    else if (!FICTIONAL_PHONE.test(phone.trim())) e.phone = PHONE_ERROR
    if (!nextStep.trim()) e.nextStep = "Write what happens next, like “Send the partner FAQ”."
    if (!nextStepDate) e.nextStepDate = "Choose when the next step is due."
    else if (nextStepDate < today) e.nextStepDate = "The date can't be in the past."
    setErrors(e)
    if (Object.keys(e).length) {
      focusFirstInvalid()
      return false
    }
    const p = crm.addProspect(
      {
        orgName: org.trim(),
        city,
        likelyTier: tier,
        contact: { name: contact.trim(), email: email.trim(), phone: phone.trim() },
        source,
        stage,
        nextStep: nextStep.trim(),
        nextStepDate,
      },
      region!,
    )
    toast.success("Prospect added", {
      description: `${p.orgName} is in ${p.stage}, owned by ${staffById.get(p.owner)?.name}.`,
    })
    return true
  }

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title="Add prospect"
      description="An organization that may become a partner."
      submitLabel="Add prospect"
      onSubmit={submit}
    >
      <FormField id="prospect-org" label="Organization" error={errors.org}>
        <Input maxLength={80} value={org} onChange={(e) => setOrg(e.target.value)} />
      </FormField>
      <FormField
        id="prospect-city"
        label="City"
        hint={
          region
            ? `Region ${region}. Owner: ${staffById.get(PRS_BY_REGION[region])?.name}.`
            : "Sets the region and owner."
        }
        error={errors.city}
      >
        <CitySelect value={city} onChange={setCity} />
      </FormField>
      <SelectField id="prospect-tier" label="Likely tier" value={tier} options={TIERS} onChange={setTier} />
      <FormField id="prospect-contact" label="Contact name" error={errors.contact}>
        <Input autoComplete="off" value={contact} onChange={(e) => setContact(e.target.value)} />
      </FormField>
      <FormField id="prospect-email" label="Email" hint={EMAIL_HINT} error={errors.email}>
        <Input type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
      </FormField>
      <FormField id="prospect-phone" label="Phone" hint={PHONE_HINT} error={errors.phone}>
        <Input type="tel" autoComplete="off" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </FormField>
      <SelectField id="prospect-source" label="Source" value={source} options={PIPELINE_SOURCES} onChange={setSource} />
      <SelectField id="prospect-stage" label="Stage" value={stage} options={PIPELINE_STAGES} onChange={setStage} />
      <FormField id="prospect-next" label="Next step" error={errors.nextStep}>
        <Input maxLength={120} value={nextStep} onChange={(e) => setNextStep(e.target.value)} />
      </FormField>
      <FormField id="prospect-next-date" label="Next step date" error={errors.nextStepDate}>
        <Input type="date" min={today} value={nextStepDate} onChange={(e) => setNextStepDate(e.target.value)} />
      </FormField>
    </SidePanel>
  )
}

/** City select; FormField passes id, aria-invalid and aria-describedby to the trigger. */
function CitySelect({ value, onChange, ...field }: { value: string; onChange: (v: string) => void; id?: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger {...field} className="w-full">
        <SelectValue placeholder="Choose a city" />
      </SelectTrigger>
      <SelectContent>
        {CITY_NAMES.map((c) => (
          <SelectItem key={c} value={c}>
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
