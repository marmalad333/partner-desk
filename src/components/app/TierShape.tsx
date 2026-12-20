import type { Tier } from "@/data"
import { TIER_SHAPE } from "@/lib/tier-shapes"

/** A tier's map shape for legends and TierBadge; decorative, since the tier name is always written beside it. */
export default function TierShape({
  tier,
  className = "size-4",
  inBadge = false,
}: {
  tier: Tier
  className?: string
  /** Use the badge fill, darkened to hold 3:1 on the card at badge size. */
  inBadge?: boolean
}) {
  const { path, fill: chartFill, badgeFill } = TIER_SHAPE[tier]
  const fill = inBadge ? badgeFill : chartFill
  return (
    <svg viewBox="-3 -3 26 26" aria-hidden="true" className={`shrink-0 overflow-visible ${className}`}>
      <path d={path} className={`${fill} stroke-card`} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={path} className="fill-none stroke-foreground/60" strokeWidth={0.75} strokeLinejoin="round" />
    </svg>
  )
}
