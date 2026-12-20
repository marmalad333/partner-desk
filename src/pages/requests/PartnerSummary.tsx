import { Link } from "react-router-dom"
import { Building2, Phone } from "lucide-react"
import { daysSinceContact, type Partner } from "@/data"
import EmailLink from "@/components/app/EmailLink"
import InitialAvatar from "@/components/app/InitialAvatar"
import TierBadge from "@/components/app/TierBadge"
import { Badge } from "@/components/ui/badge"
import { contactMethodPhrase, formatDaysAgo } from "@/lib/partner-table"
import { partnerHref } from "@/lib/links"
import { ProfileCard } from "@/pages/partners/PartnerProfile"
import { useCrm } from "@/state/crm"
import type { ReactNode } from "react"

export const linkClass =
  "w-fit rounded-sm text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/75"

/** The requesting partner at a glance: who they are and how to reach the primary contact. */
export default function PartnerSummary({ partner, now, action }: { partner: Partner; now: Date; action?: ReactNode }) {
  const crm = useCrm()
  const primary = crm.contactsFor(partner.id).find((c) => c.primary)

  return (
    <ProfileCard id="partner-heading" icon={Building2} title="Partner">
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <InitialAvatar name={partner.name} size="default" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <Link to={partnerHref(partner.id)} className={`${linkClass} font-medium`}>
              {partner.name}
            </Link>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
              <TierBadge tier={partner.tier} />
              <span>Region {partner.region} · {partner.city}</span>
            </p>
            <p className="text-muted-foreground tabular-nums">
              Last contact {formatDaysAgo(daysSinceContact(partner, now)).toLowerCase()},{" "}
              {contactMethodPhrase(partner.lastContactMethod)}
            </p>
          </div>
        </div>

        {primary && (
          <div className="flex flex-col gap-0.5 border-t pt-3">
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{primary.name}</span>
              <Badge variant="outline">Primary</Badge>
            </p>
            <p className="text-muted-foreground">{primary.role}</p>
            <a
              href={`tel:${primary.phone.replace(/[^\d]/g, "")}`}
              className={`${linkClass} flex items-center gap-1.5 tabular-nums`}
            >
              <Phone aria-hidden="true" className="size-3.5" />
              <span>
                <span className="sr-only">Call </span>
                {primary.phone}
              </span>
            </a>
            <EmailLink email={primary.email} name={primary.name} />
          </div>
        )}
        {action}
      </div>
    </ProfileCard>
  )
}
