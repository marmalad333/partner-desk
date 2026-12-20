import { useEffect, useState, type ReactNode } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeft,
  ClipboardCheck,
  CalendarDays,
  GraduationCap,
  History,
  Inbox,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react"
import {
  daysSinceContact,
  locationFor,
  moduleById,
  staffById,
  type Activity,
  type ActivityType,
  type Contact,
  type Partner,
} from "@/data"
import { calendarDaysBetween } from "@/data/dates"
import InitialAvatar from "@/components/app/InitialAvatar"
import PageHeader from "@/components/app/PageHeader"
import PartnerMap from "@/components/app/PartnerMap"
import SectionHeading from "@/components/app/SectionHeading"
import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card"
import { contactMethodPhrase, formatDaysAgo } from "@/lib/partner-table"
import { requestHref } from "@/lib/links"
import { useCrm } from "@/state/crm"

const fullDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })

const ACTIVITY_ICON: Record<ActivityType, LucideIcon> = {
  call: Phone,
  email: Mail,
  meeting: Users,
  "training assigned": GraduationCap,
  event: CalendarDays,
  "request update": ClipboardCheck,
}

const ACTIVITY_LABEL: Record<ActivityType, string> = {
  call: "Call",
  email: "Email",
  meeting: "Meeting",
  "training assigned": "Training assigned",
  event: "Event",
  "request update": "Request update",
}

const PREFERS: Record<Contact["preferredMethod"], string> = {
  call: "Prefers a call",
  email: "Prefers email",
  text: "Prefers a text",
}

const linkClass =
  "w-fit rounded-sm text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"

/** A card with an icon heading and an optional action next to it. */
export function ProfileCard({
  id,
  icon,
  title,
  action,
  children,
}: {
  id: string
  icon: LucideIcon
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <Card>
      <section aria-labelledby={id} className="flex flex-col gap-3">
        <CardHeader>
          <SectionHeading id={id} icon={icon}>
            {title}
          </SectionHeading>
          {action && <CardAction>{action}</CardAction>}
        </CardHeader>
        <CardContent>{children}</CardContent>
      </section>
    </Card>
  )
}

export interface ProfileActions {
  logActivity?: ReactNode
  assignTraining?: ReactNode
  addContact?: ReactNode
  editContact?: (c: Contact) => ReactNode
}

export default function PartnerProfile({ actions = {} }: { actions?: ProfileActions }) {
  const { id = "" } = useParams()
  const crm = useCrm()
  const [now] = useState(() => new Date())
  const partner = crm.partnerById.get(id)

  useEffect(() => {
    document.title = `${partner?.name ?? "Partner not found"} · Partner Desk`
  }, [partner?.name])

  if (!partner) {
    return (
      <>
        <BackLink />
        <PageHeader title="Partner not found">
          <p className="text-muted-foreground">There's no partner with the ID “{id}”.</p>
        </PageHeader>
      </>
    )
  }

  const location = locationFor(partner.id)
  const address = location ? `${location.street}, ${location.city}, ${location.state}` : partner.city
  const contacts = crm.contactsFor(partner.id)
  const activity = crm.activityFor(partner.id)
  const modules = crm.assignedModulesFor(partner.id).flatMap((m) => moduleById.get(m) ?? [])
  const openRequests = crm.requests
    .filter((r) => r.partnerId === partner.id && r.status !== "Closed")
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))

  return (
    <>
      <BackLink />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <InitialAvatar name={partner.name} size="lg" />
          <PageHeader title={partner.name}>
            <p className="tabular-nums">
              {partner.tier} · Region {partner.region} · {partner.city}
            </p>
            <p className="text-muted-foreground">{address}</p>
            <p className="text-muted-foreground tabular-nums">
              Last contact {formatDaysAgo(daysSinceContact(partner, now)).toLowerCase()},{" "}
              {contactMethodPhrase(partner.lastContactMethod)}
            </p>
          </PageHeader>
        </div>
        {actions.logActivity}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <ProfileCard id="open-requests-heading" icon={Inbox} title={`Open requests (${openRequests.length})`}>
            {openRequests.length === 0 ? (
              <p className="text-muted-foreground">No open requests.</p>
            ) : (
              <ul className="flex flex-col divide-y">
                {openRequests.map((r) => (
                  <li key={r.id} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
                    <Link to={requestHref(r.id)} className={`${linkClass} font-medium`}>
                      {r.description}
                    </Link>
                    <p className="text-muted-foreground tabular-nums">
                      {r.type} · {r.status} · submitted{" "}
                      {formatDaysAgo(calendarDaysBetween(new Date(r.submittedAt), now)).toLowerCase()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </ProfileCard>

          <ProfileCard id="activity-heading" icon={History} title="Activity">
            <ActivityTimeline activity={activity} now={now} />
          </ProfileCard>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <ProfileCard id="contacts-heading" icon={Users} title="Contacts" action={actions.addContact}>
            <ul className="flex flex-col divide-y">
              {contacts.map((c) => (
                <li key={c.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <InitialAvatar name={c.name} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{c.name}</span>
                      {c.primary && <Badge variant="outline">Primary</Badge>}
                    </p>
                    <p className="text-muted-foreground">{c.role}</p>
                    <a href={`mailto:${c.email}`} className={`${linkClass} break-all`}>
                      {c.email}
                    </a>
                    <a href={`tel:${c.phone.replace(/[^\d]/g, "")}`} className={`${linkClass} tabular-nums`}>
                      {c.phone}
                    </a>
                    <p className="text-muted-foreground">{PREFERS[c.preferredMethod]}</p>
                  </div>
                  {actions.editContact?.(c)}
                </li>
              ))}
            </ul>
          </ProfileCard>

          <ProfileCard id="location-heading" icon={MapPin} title="Location">
            <div className="flex flex-col gap-2">
              {location && (
                <PartnerMap
                  lat={location.lat}
                  lng={location.lng}
                  label={`Map showing ${partner.name} in ${partner.city}`}
                />
              )}
              <p>{address}</p>
            </div>
          </ProfileCard>

          <ProfileCard id="services-heading" icon={Sparkles} title="Services and languages">
            <Services partner={partner} />
          </ProfileCard>

          <ProfileCard id="training-heading" icon={GraduationCap} title="Training" action={actions.assignTraining}>
            <div className="flex flex-col gap-3">
              <p>
                <span className="text-muted-foreground">Status: </span>
                <span className="font-medium">{partner.trainingStatus}</span>
              </p>
              {modules.length === 0 ? (
                <p className="text-muted-foreground">No modules assigned.</p>
              ) : (
                <div>
                  <h3 className="font-medium">Assigned modules</h3>
                  <ul className="mt-1 flex flex-col gap-1 tabular-nums">
                    {modules.map((m) => (
                      <li key={m.id} className="flex justify-between gap-3">
                        <span>{m.title}</span>
                        <span className="shrink-0 text-muted-foreground">{m.minutes} min</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </ProfileCard>
        </div>
      </div>
    </>
  )
}

function BackLink() {
  return (
    <Link to="/partners" className={`${linkClass} -mb-4 flex items-center gap-1.5`}>
      <ArrowLeft aria-hidden="true" className="size-4" />
      All partners
    </Link>
  )
}

function Services({ partner }: { partner: Partner }) {
  const { hasEventSpace, hasComputers, languages } = partner.services
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 tabular-nums">
      <dt className="text-muted-foreground">Event space</dt>
      <dd>{hasEventSpace ? "Yes" : "No"}</dd>
      <dt className="text-muted-foreground">Computers</dt>
      <dd>{hasComputers ? "Yes" : "No"}</dd>
      <dt className="text-muted-foreground">Languages</dt>
      <dd>{languages.join(", ")}</dd>
      <dt className="text-muted-foreground">Claimants a month</dt>
      <dd>About {partner.claimantsServedPerMonth}</dd>
    </dl>
  )
}

function ActivityTimeline({ activity, now }: { activity: Activity[]; now: Date }) {
  return (
    <ol className="flex flex-col">
      {activity.map((a, i) => {
        const Icon = ACTIVITY_ICON[a.type]
        const at = new Date(a.at)
        const last = i === activity.length - 1
        return (
          <li key={a.id} className="flex gap-3">
            {/* Icon on a vertical line; the type is also written out, so the icon isn't the only cue. */}
            <div className="flex flex-col items-center">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Icon aria-hidden="true" className="size-3.5 text-primary" />
              </span>
              {!last && <span aria-hidden="true" className="w-px flex-1 bg-border" />}
            </div>
            <div className={`flex min-w-0 flex-col gap-0.5 ${last ? "" : "pb-4"}`}>
              <p className="flex flex-wrap gap-x-2 tabular-nums">
                <span className="font-medium">{ACTIVITY_LABEL[a.type]}</span>
                <time dateTime={a.at} className="text-muted-foreground">
                  {fullDate.format(at)} · {formatDaysAgo(calendarDaysBetween(at, now)).toLowerCase()}
                </time>
              </p>
              <p className="text-pretty">{a.summary}</p>
              <p className="text-muted-foreground">Logged by {staffById.get(a.loggedBy)?.name ?? "Unknown"}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
