import type { Tier } from "@/data"

/**
 * Each tier has its own shape and its own data color, so a pin can be told apart by either.
 * badgeFill is the same hue stepped darker where needed, so the small shape in TierBadge holds 3:1.
 * Paths are in a 20×20 box. Colors are the chart tokens: data only (charts, pins, legends, TierBadge), never UI chrome.
 */
export const TIER_SHAPE: Record<Tier, { name: string; path: string; fill: string; badgeFill: string }> = {
  "Full-service": { name: "circle", path: "M2 10a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z", fill: "fill-chart-1", badgeFill: "fill-tier-shape-full-service" },
  Referral: { name: "square", path: "M3 3h14v14H3Z", fill: "fill-chart-2", badgeFill: "fill-tier-shape-referral" },
  Host: { name: "triangle", path: "M10 1.5 18.8 17.5H1.2Z", fill: "fill-chart-3", badgeFill: "fill-tier-shape-host" },
}

/** SVG markup for a Leaflet pin. A light outline and a dark hairline keep it visible on any tile. */
export function tierPinSvg(tier: Tier, size: number, selected = false): string {
  const { path, fill } = TIER_SHAPE[tier]
  const ring = selected
    ? `<path d="${path}" class="fill-none stroke-foreground" stroke-width="5" stroke-linejoin="round"/>`
    : ""
  return `<svg viewBox="-3 -3 26 26" width="${size}" height="${size}" aria-hidden="true" class="overflow-visible">${ring}<path d="${path}" class="${fill} stroke-card" stroke-width="2.5" stroke-linejoin="round"/><path d="${path}" class="fill-none stroke-foreground/60" stroke-width="0.75" stroke-linejoin="round"/></svg>`
}
