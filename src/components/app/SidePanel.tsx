import { useRef, type FormEvent, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  submitLabel: string
  /** Return true when the form saved; the panel then closes. */
  onSubmit: () => boolean
  children: ReactNode
  /** Where focus goes on close if the opener is gone, e.g. its card moved to another column. */
  fallbackFocus?: () => HTMLElement | null | undefined
}

/**
 * A form in a side panel. Non-modal, so the page behind stays readable and nothing is blocked.
 * Opening focuses the first field; closing (Save, Cancel, Escape, or X) returns focus to
 * whatever opened the panel. Clicking elsewhere on the page doesn't throw away what's typed.
 */
export default function SidePanel({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  onSubmit,
  children,
  fallbackFocus,
}: Props) {
  const returnTo = useRef<HTMLElement | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (onSubmit()) onOpenChange(false)
  }

  return (
    <Sheet modal={false} open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="w-full overflow-y-auto sm:max-w-md"
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          // Remember the opener before focus moves into the panel.
          returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          formRef.current?.querySelector<HTMLElement>("input, textarea, button[role=combobox], button[role=checkbox]")?.focus()
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          const opener = returnTo.current
          if (opener?.isConnected) opener.focus()
          else fallbackFocus?.()?.focus()
        }}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-1 flex-col">
          <div className="flex flex-col gap-4 px-4">{children}</div>
          <SheetFooter className="mt-auto flex-row justify-start">
            <Button type="submit">{submitLabel}</Button>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
