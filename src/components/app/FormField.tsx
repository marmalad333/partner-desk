import type { ReactElement } from "react"
import { cloneElement } from "react"
import { Label } from "@/components/ui/label"

interface Props {
  id: string
  label: string
  hint?: string
  error?: string
  /** The control. It gets id, aria-invalid, and aria-describedby from here. */
  children: ReactElement<Record<string, unknown>>
}

/** Label, control, hint, and error, wired together so screen readers read all of them. */
export default function FormField({ id, label, hint, error, children }: Props) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {cloneElement(children, { id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
