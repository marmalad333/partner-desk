import { useCallback } from "react"
import { CircleMarker, MapContainer, TileLayer } from "react-leaflet"
import type { Map as LeafletMap } from "leaflet"
import "leaflet/dist/leaflet.css"

// Standard OpenStreetMap tiles, lightened with a CSS filter (see .partner-map in index.css).
// CARTO's light basemap now needs an API key; a keyed light style (e.g. Stadia, MapTiler) can
// replace this URL later. OSM tiles are fine for a low-traffic prototype under their usage policy.
const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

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
        <TileLayer url={TILES} attribution={ATTRIBUTION} maxZoom={19} />
        <CircleMarker center={[lat, lng]} radius={8} className="partner-pin" />
      </MapContainer>
    </div>
  )
}
