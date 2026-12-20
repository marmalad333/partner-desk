import type { NavItem } from "@/config/nav"
import PageHeader from "@/components/app/PageHeader"
import { Card, CardContent } from "@/components/ui/card"

/** Stand-in for a page that isn't built yet. */
export default function Placeholder({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <>
      <PageHeader title={item.label}>
        <p className="text-muted-foreground">{item.purpose}</p>
      </PageHeader>
      <Card className="max-w-xl">
        <CardContent className="flex items-center gap-3">
          <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
          <p>This page isn't built yet.</p>
        </CardContent>
      </Card>
    </>
  )
}
