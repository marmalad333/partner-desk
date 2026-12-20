import { useCallback, useEffect, useMemo } from "react"
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet"
import L, { type Map as LeafletMap } from "leaflet"
import "leaflet/dist/leaflet.css"
import { TIERS, type Partner, type PartnerLocation, type Tier } from "@/data"
import { TILE_ATTRIBUTION, TILE_MAX_ZOOM, TILE_URL } from "@/lib/map-tiles"
import { tierPinSvg } from "@/lib/tier-shapes"

export interface MapPoint {
  partner: Partner
  location: PartnerLocation
}

interface Props {
  points: MapPoint[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  label: string
}

const PIN = 26
const SELECTED_PIN = 36

const icon = (tier: Tier, selected: boolean) => {
  const size = selected ? SELECTED_PIN : PIN
  return L.divIcon({
    html: tierPinSvg(tier, size, selected),
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}
// Six icons in all, made once.
const ICONS = Object.fromEntries(TIERS.map((t) => [t, { off: icon(t, false), on: icon(t, true) }])) as Record<
  Tier,
  { off: L.DivIcon; on: L.DivIcon }
>

/** Fits the map to the visible pins whenever the filtered set changes. */
function FitToPoints({ points }: { points: MapPoint[] }) {
  const map = useMap()
  const key = points.map((p) => p.partner.id).join()
  useEffect(() => {
    if (points.length === 0) return
    const bounds = L.latLngBounds(points.map((p) => [p.location.lat, p.location.lng] as [number, number]))
    map.fitBounds(bounds, { paddingTopLeft: [56, 32], paddingBottomRight: [32, 32], maxZoom: 12 })
    // Only when the set of partners changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map])
  return null
}

/** Clicking the map itself (not a pin) closes the partner card. */
function ClickAway({ onClick }: { onClick: () => void }) {
  useMapEvents({ click: onClick })
  return null
}

/**
 * Every partner as a pin with its tier's shape and color. Pins aren't tab stops (80 of them
 * would trap keyboard users); the List view is the keyboard path to the same partners.
 */
export default function AllPartnersMap({ points, selectedId, onSelect, label }: Props) {
  const nameMap = useCallback(
    (map: LeafletMap | null) => {
      const el = map?.getContainer()
      if (!el) return
      el.setAttribute("role", "region")
      el.setAttribute("aria-label", label)
    },
    [label],
  )
  const markers = useMemo(
    () =>
      points.map(({ partner, location }) => {
        const selected = partner.id === selectedId
        return (
          <Marker
            key={partner.id}
            position={[location.lat, location.lng]}
            icon={ICONS[partner.tier][selected ? "on" : "off"]}
            keyboard={false}
            title={`${partner.name} (${partner.tier})`}
            zIndexOffset={selected ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(partner.id) }}
          />
        )
      }),
    [points, selectedId, onSelect],
  )

  return (
    <MapContainer
      ref={nameMap}
      center={[44.3, -85.4]}
      zoom={6}
      scrollWheelZoom
      className="h-full min-h-96 w-full"
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={TILE_MAX_ZOOM} />
      <FitToPoints points={points} />
      <ClickAway onClick={() => onSelect(null)} />
      {markers}
    </MapContainer>
  )
}
