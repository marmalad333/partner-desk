import { useRef, useState } from "react"
import type { Partner, PartnerRequest, RequestStatus } from "@/data"
import { daysSinceContact } from "@/data"
import { calendarDaysBetween } from "@/data/dates"
import InitialAvatar from "@/components/app/InitialAvatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { contactMethodPhrase, formatDaysAgo } from "@/lib/partner-table"

const ACTIONS: { status: RequestStatus; label: string }[] = [
  { status: "In progress", label: "Mark in progress" },
  { status: "Waiting on agency", label: "Mark waiting on agency" },
]

interface Props {
  request: PartnerRequest | null
  partner: Partner | null
  onOpenChange: (open: boolean) => void
  onSetStatus: (id: string, status: RequestStatus) => void
  /** Where focus goes when the panel closes from inside (Escape or the close button). */
  onReturnFocus: () => void
  now: Date
}

export default function RequestSheet({ request, partner, onOpenChange, onSetStatus, onReturnFocus, now }: Props) {
  // Tied to a request id so switching requests clears the message.
  const closedFromOutside = useRef(false)
  const [announcement, setAnnouncement] = useState<{ id: string; text: string } | null>(null)

  return (
    // Non-modal: no overlay, and the rest of the page stays usable while the panel is open.
    <Sheet
      modal={false}
      open={request !== null}
      onOpenChange={(open) => {
        if (!open) setAnnouncement(null)
        else closedFromOutside.current = false
        onOpenChange(open)
      }}
    >
      <SheetContent
        className="w-full overflow-y-auto outline-none sm:max-w-md"
        // Clicking another request row should switch the panel, not close it.
        // Land on the panel itself, not on the first action button.
        onOpenAutoFocus={(e) => {
          closedFromOutside.current = false
          e.preventDefault()
          ;(e.currentTarget as HTMLElement | null)?.focus()
        }}
        onInteractOutside={(e) => {
          const target = e.target as HTMLElement | null
          if (target?.closest("[data-request-row]")) e.preventDefault()
          else closedFromOutside.current = true
        }}
        // Radix can't return focus on its own here (there's no SheetTrigger), so do it ourselves,
        // unless the user closed the panel by clicking somewhere else on the page.
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          if (!closedFromOutside.current) onReturnFocus()
        }}
      >
        {request && partner && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-3">
                <InitialAvatar name={partner.name} size="default" />
                <SheetTitle>{partner.name}</SheetTitle>
              </div>
              <SheetDescription className="tabular-nums">
                {request.type} request · submitted{" "}
                {formatDaysAgo(calendarDaysBetween(new Date(request.submittedAt), now)).toLowerCase()}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-col gap-4 px-4">
              <p>
                <span className="text-muted-foreground">Status: </span>
                <span className="font-medium">{request.status}</span>
              </p>
              <div>
                <h3 className="text-sm font-medium">Request</h3>
                <p className="mt-1 text-pretty">{request.description}</p>
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-medium">Partner</h3>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 tabular-nums">
                  <dt className="text-muted-foreground">Tier</dt>
                  <dd>{partner.tier}</dd>
                  <dt className="text-muted-foreground">Region</dt>
                  <dd>
                    Region {partner.region} · {partner.city}
                  </dd>
                  <dt className="text-muted-foreground">Contact</dt>
                  <dd className="flex min-w-0 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <InitialAvatar name={partner.contact.name} />
                      {partner.contact.name}
                    </span>
                    <a
                      href={`mailto:${partner.contact.email}`}
                      className="truncate rounded-sm text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {partner.contact.email}
                    </a>
                    <a
                      href={`tel:${partner.contact.phone.replace(/[^\d]/g, "")}`}
                      className="w-fit rounded-sm text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {partner.contact.phone}
                    </a>
                  </dd>
                  <dt className="text-muted-foreground">Languages</dt>
                  <dd>{partner.services.languages.join(", ")}</dd>
                  <dt className="text-muted-foreground">Last contact</dt>
                  <dd>
                    {formatDaysAgo(daysSinceContact(partner, now))}, {contactMethodPhrase(partner.lastContactMethod)}
                  </dd>
                </dl>
              </div>
            </div>

            <SheetFooter className="flex-col gap-2 sm:flex-col">
              {ACTIONS.map(({ status, label }) => {
                const current = request.status === status
                return (
                  // aria-disabled, not disabled, so focus stays on the button after it's pressed.
                  <Button
                    key={status}
                    variant={status === "In progress" ? "default" : "outline"}
                    aria-disabled={current}
                    className="aria-disabled:opacity-50"
                    onClick={() => {
                      if (current) return
                      onSetStatus(request.id, status)
                      setAnnouncement({ id: request.id, text: `Status changed to ${status}.` })
                    }}
                  >
                    {label}
                  </Button>
                )
              })}
              <p role="status" className="min-h-5 text-sm text-muted-foreground">
                {announcement?.id === request.id ? announcement.text : ""}
              </p>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
