import type { Tier } from "@/data"
import TierShape from "@/components/app/TierShape"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

/**
 * A partner's tier: its map shape in the tier's data color, plus the tier name.
 * Shape and label carry the meaning, so color is never the only signal; text and border stay neutral.
 * Shape fill and border both hold 3:1+ on the card (tokens in src/index.css).
 */
export default function TierBadge({ tier, className, id }: { tier: Tier; className?: string; id?: string }) {
  return (
    <Badge id={id} variant="outline" className={cn("gap-1.5 border-badge-border bg-card", className)}>
      <TierShape tier={tier} inBadge />
      {tier}
    </Badge>
  )
}
