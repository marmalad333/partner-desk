import { useId } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export interface SummaryItem {
  key: string
  label: string
  value: number
  context: string
  onSelect: () => void
}

export default function SummaryCards({ items }: { items: SummaryItem[] }) {
  return (
    <section aria-label="Summary">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
  return (
    // The button stretches over the whole card (after:inset-0), so the card is one click target
    // and one tab stop, while the number and context stay outside the button's name.
    <Card className="relative w-full transition-colors hover:bg-muted/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
      <CardHeader>
        {/* Room for a two-line label, so the numbers line up across cards. */}
        <CardTitle className="lg:min-h-10">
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
      <CardContent className="flex flex-col gap-1">
        <p id={`${id}-value`} className="text-3xl font-semibold tracking-tight tabular-nums">
          {item.value}
        </p>
        <p id={`${id}-context`} className="text-sm text-muted-foreground tabular-nums">
          {item.context}
        </p>
      </CardContent>
    </Card>
  )
}
