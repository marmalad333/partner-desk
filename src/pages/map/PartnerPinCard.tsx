import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, X } from "lucide-react"
import type { Partner } from "@/data"
import InitialAvatar from "@/components/app/InitialAvatar"
import TierBadge from "@/components/app/TierBadge"
import { Button } from "@/components/ui/button"
import { partnerHref } from "@/lib/links"

interface Props {
  partner: Partner
  onClose: () => void
}

/** The card for a clicked pin. It's in the page (not a popup), takes focus, and Esc closes it. */
export default function PartnerPinCard({ partner, onClose }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [partner.id])
  const services = [
    partner.services.hasEventSpace && "Event space",
    partner.services.hasComputers && "Computers",
  ].filter(Boolean)

  return (
    <section
      aria-labelledby="pin-card-title"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose()
      }}
      className="absolute inset-x-3 bottom-3 z-1000 flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card ring-1 ring-border sm:right-auto sm:w-80"
    >
      <div className="flex items-start gap-3">
        <InitialAvatar name={partner.name} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id="pin-card-title" ref={heading} tabIndex={-1} className="font-semibold outline-none">
            {partner.name}
          </h2>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
            <TierBadge tier={partner.tier} />
            <span>Region {partner.region} · {partner.city}</span>
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" className="-mt-1 -mr-2" onClick={onClose} aria-label="Close partner card">
          <X aria-hidden="true" />
        </Button>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-muted-foreground">Services</dt>
        <dd>{services.length ? services.join(", ") : "No event space or computers"}</dd>
        <dt className="text-muted-foreground">Languages</dt>
        <dd>{partner.services.languages.join(", ")}</dd>
        <dt className="text-muted-foreground">Contact</dt>
        <dd>{partner.contact.name}</dd>
      </dl>
      <Link
        to={partnerHref(partner.id)}
        className="flex w-fit items-center gap-1.5 rounded-sm font-medium text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/75"
      >
        View profile
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  )
}
