import { useCallback } from "react"
import { CircleMarker, MapContainer, TileLayer } from "react-leaflet"
import type { Map as LeafletMap } from "leaflet"
import "leaflet/dist/leaflet.css"
import { TILE_ATTRIBUTION, TILE_MAX_ZOOM, TILE_URL } from "@/lib/map-tiles"

interface Props {
  lat: number
  lng: number
  /** What the map shows, for screen readers, e.g. "Map showing Kingfisher Community Room in Grand Rapids". */
  label: string
}

/**
 * Small map with one pin. The address is always shown as text next to it, so the map adds
 * context but isn't the only way to get the location.
 */
export default function PartnerMap({ lat, lng, label }: Props) {
  // Leaflet makes its container focusable (arrow keys pan, +/- zoom); name it once the map exists.
  const nameMap = useCallback(
    (map: LeafletMap | null) => {
      const el = map?.getContainer()
      if (!el) return
      el.setAttribute("role", "region")
      el.setAttribute("aria-label", `${label}. Use arrow keys to pan, plus and minus to zoom.`)
    },
    [label],
  )

  return (
    // isolate: Leaflet's panes use z-index 400+, which would otherwise cover side panels.
    <div className="partner-map isolate overflow-hidden rounded-lg border">
      <MapContainer
        ref={nameMap}
        center={[lat, lng]}
        zoom={13}
        scrollWheelZoom={false}
        className="h-56 w-full"
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={TILE_MAX_ZOOM} />
        <CircleMarker center={[lat, lng]} radius={8} className="partner-pin" />
      </MapContainer>
    </div>
  )
}
