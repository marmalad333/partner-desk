import {
  CalendarDays,
  CalendarRange,
  Inbox,
  Map,
  Sun,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  label: string
  path: string
  icon: LucideIcon
  /** One line on what the page is for; shown on placeholder pages until they're built. */
  purpose: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Today", path: "/dashboard", icon: Sun, purpose: "What needs your attention today." },
  {
    label: "Requests",
    path: "/requests",
    icon: Inbox,
    purpose: "Every partner request, from email, phone, and forms, in one queue.",
  },
  { label: "Partners", path: "/partners", icon: Users, purpose: "Every partner in the network." },
  {
    label: "Map",
    path: "/map",
    icon: Map,
    purpose: "Where partners are, and which areas have no hands-on claim help.",
  },
  {
    label: "Events",
    path: "/events",
    icon: CalendarDays,
    purpose: "Trainings and outreach events with partners.",
  },
  {
    label: "Pipeline",
    path: "/pipeline",
    icon: Workflow,
    purpose: "Organizations on their way to becoming partners.",
  },
  {
    label: "This week",
    path: "/this-week",
    icon: CalendarRange,
    purpose: "Your plan for the week ahead.",
  },
]
