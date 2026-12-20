import { useId } from "react"
import type { LucideIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export interface SummaryItem {
  key: string
  label: string
  icon: LucideIcon
  value: number
  context: string
  onSelect: () => void
}

export default function SummaryCards({ items }: { items: SummaryItem[] }) {
  return (
    <section aria-label="Summary">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {items.map((item) => (
          <li key={item.key} className="flex">
            <SummaryCard item={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function SummaryCard({ item }: { item: SummaryItem }) {
  const id = useId()
  const Icon = item.icon
  return (
    // The button stretches over the whole card (after:inset-0), so the card is one click target
    // and one tab stop, while the number and context stay outside the button's name.
    <Card size="sm" className="relative w-full gap-1 transition-colors hover:bg-accent/40 has-focus-visible:ring-3 has-focus-visible:ring-ring/75">
      <CardHeader>
        <CardTitle className="flex items-start gap-2">
          <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <button
            type="button"
            onClick={item.onSelect}
            aria-describedby={`${id}-value ${id}-context`}
            className="text-left text-sm font-medium text-muted-foreground outline-none after:absolute after:inset-0 after:content-['']"
          >
            {item.label}
          </button>
        </CardTitle>
      </CardHeader>
      {/* Number and context share one line to keep the cards short. */}
      <CardContent className="flex flex-wrap items-baseline gap-x-2">
        <p id={`${id}-value`} className="text-2xl font-semibold tracking-tight tabular-nums">
          {item.value}
        </p>
        <p id={`${id}-context`} className="text-sm text-muted-foreground tabular-nums">
          {item.context}
        </p>
      </CardContent>
    </Card>
  )
}
