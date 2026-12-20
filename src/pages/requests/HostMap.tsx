import { useCallback, useMemo } from "react"
import { MapContainer, Marker, TileLayer } from "react-leaflet"
import L, { type Map as LeafletMap } from "leaflet"
import "leaflet/dist/leaflet.css"
import type { PartnerLocation } from "@/data"
import type { HostCandidate } from "@/lib/host-finder"
import { TILE_ATTRIBUTION, TILE_MAX_ZOOM, TILE_URL } from "@/lib/map-tiles"

interface Props {
  requester: { name: string; location: PartnerLocation }
  candidates: HostCandidate[]
  selectedId: string | null
  onSelect: (partnerId: string) => void
}

const pin = (html: string, size: number) =>
  L.divIcon({ html, className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2] })

/**
 * The requesting partner (a square) and numbered candidate hosts (circles, numbered like the list).
 * Pins aren't tab stops: the list beside the map is the keyboard and screen reader path, and
 * clicking a pin is a shortcut for choosing in the list.
 */
export default function HostMap({ requester, candidates, selectedId, onSelect }: Props) {
  const bounds = useMemo(
    () =>
      L.latLngBounds([
        [requester.location.lat, requester.location.lng],
        ...candidates.map((c) => [c.location.lat, c.location.lng] as [number, number]),
      ]),
    // Fit once per request; selecting a host doesn't move the map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [requester.location],
  )

  const nameMap = useCallback(
    (map: LeafletMap | null) => {
      const el = map?.getContainer()
      if (!el) return
      el.setAttribute("role", "region")
      el.setAttribute(
        "aria-label",
        `Map of ${requester.name} and ${candidates.length} candidate hosts. The same hosts are listed beside the map. Use arrow keys to pan, plus and minus to zoom.`,
      )
    },
    [requester.name, candidates.length],
  )

  return (
    <div className="partner-map isolate overflow-hidden rounded-lg border">
      <MapContainer
        ref={nameMap}
        bounds={bounds}
        // Extra room top-left keeps pins clear of the zoom buttons.
        boundsOptions={{ paddingTopLeft: [60, 40], paddingBottomRight: [32, 32] }}
        scrollWheelZoom={false}
        className="h-80 w-full"
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={TILE_MAX_ZOOM} />
        <Marker
          position={[requester.location.lat, requester.location.lng]}
          icon={pin('<span class="requester-pin"></span>', 36)}
          keyboard={false}
          title={`${requester.name} (requesting partner)`}
          // Below the host pins: a host in the same town covers the middle, and the square's
          // corners still show around it.
          zIndexOffset={-1000}
        />
        {candidates.map((c, i) => (
          <Marker
            key={c.partner.id}
            position={[c.location.lat, c.location.lng]}
            icon={pin(
              `<span class="host-pin${c.partner.id === selectedId ? " is-selected" : ""}">${i + 1}</span>`,
              26,
            )}
            keyboard={false}
            title={`${i + 1}. ${c.partner.name}`}
            zIndexOffset={c.partner.id === selectedId ? 900 : 0}
            eventHandlers={{ click: () => onSelect(c.partner.id) }}
          />
        ))}
      </MapContainer>
    </div>
  )
}
