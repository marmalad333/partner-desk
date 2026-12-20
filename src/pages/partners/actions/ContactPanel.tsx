import { useState } from "react"
import { toast } from "sonner"
import { PREFERRED_METHODS, type Contact, type Partner, type PreferredMethod } from "@/data"
import FormField from "@/components/app/FormField"
import { focusFirstInvalid } from "@/lib/forms"
import SidePanel from "@/components/app/SidePanel"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCrm } from "@/state/crm"

const METHOD_LABEL: Record<PreferredMethod, string> = { call: "Call", email: "Email", text: "Text" }

// Everything in Partner Desk is fictional, so the form only accepts fictional contact details.
const PHONE = /^\(\d{3}\) 555-01\d{2}$/
const EMAIL = /^[^\s@]+@([a-z0-9-]+\.)*example\.org$/i

type Fields = { name: string; role: string; email: string; phone: string }
type Errors = Partial<Record<keyof Fields, string>>

function validateContact(f: Fields): Errors {
  const e: Errors = {}
  if (!f.name.trim()) e.name = "Enter the contact's name."
  if (!f.role.trim()) e.role = "Enter their role, like Case manager."
  if (!f.email.trim()) e.email = "Enter an email address."
  else if (!EMAIL.test(f.email.trim())) e.email = "Use an email address ending in example.org."
  if (!f.phone.trim()) e.phone = "Enter a phone number."
  else if (!PHONE.test(f.phone.trim())) e.phone = "Use the format (616) 555-0123, with 555-0100 to 555-0199."
  return e
}

interface Props {
  partner: Partner
  /** The contact to edit; omit to add one. */
  contact?: Contact
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ContactPanel({ partner, contact, open, onOpenChange }: Props) {
  const crm = useCrm()
  const [fields, setFields] = useState<Fields>({
    name: contact?.name ?? "",
    role: contact?.role ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
  })
  const [method, setMethod] = useState<PreferredMethod>(contact?.preferredMethod ?? "email")
  const [primary, setPrimary] = useState(contact?.primary ?? false)
  const [errors, setErrors] = useState<Errors>({})
  // The current primary can't be unchecked here: there must always be one.
  const lockedPrimary = contact?.primary === true

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFields((f) => ({ ...f, [k]: e.target.value }))

  function submit() {
    const next = validateContact(fields)
    setErrors(next)
    if (Object.keys(next).length) {
      focusFirstInvalid()
      return false
    }
    const saved = crm.saveContact(partner.id, {
      id: contact?.id,
      name: fields.name.trim(),
      role: fields.role.trim(),
      email: fields.email.trim().toLowerCase(),
      phone: fields.phone.trim(),
      preferredMethod: method,
      primary,
    })
    toast.success(contact ? "Contact updated" : "Contact added", {
      description: `${saved.name}${saved.primary && !contact?.primary ? " is now the primary contact." : ""}`,
    })
    return true
  }

  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title={contact ? `Edit ${contact.name}` : "Add contact"}
      description={partner.name}
      submitLabel={contact ? "Save contact" : "Add contact"}
      onSubmit={submit}
    >
      <FormField id="contact-name" label="Name" error={errors.name}>
        <Input autoComplete="off" value={fields.name} onChange={set("name")} />
      </FormField>
      <FormField id="contact-role" label="Role" error={errors.role}>
        <Input autoComplete="off" value={fields.role} onChange={set("role")} />
      </FormField>
      <FormField id="contact-email" label="Email" hint="Fictional addresses only: ending in example.org." error={errors.email}>
        <Input type="email" autoComplete="off" value={fields.email} onChange={set("email")} />
      </FormField>
      <FormField id="contact-phone" label="Phone" hint="Fictional numbers only: (NNN) 555-0100 to 555-0199." error={errors.phone}>
        <Input type="tel" autoComplete="off" value={fields.phone} onChange={set("phone")} />
      </FormField>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="contact-method">Prefers</Label>
        <Select value={method} onValueChange={(v) => setMethod(v as PreferredMethod)}>
          <SelectTrigger id="contact-method" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PREFERRED_METHODS.map((m) => (
              <SelectItem key={m} value={m}>
                {METHOD_LABEL[m]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <Checkbox
            id="contact-primary"
            checked={primary}
            disabled={lockedPrimary}
            onCheckedChange={(c) => setPrimary(c === true)}
            aria-describedby="contact-primary-hint"
          />
          <Label htmlFor="contact-primary">Primary contact</Label>
        </div>
        <p id="contact-primary-hint" className="text-xs text-muted-foreground">
          {lockedPrimary
            ? "This is the primary contact. To change it, mark another contact as primary."
            : "Marking this contact primary moves the label from the current primary."}
        </p>
      </div>
    </SidePanel>
  )
}
