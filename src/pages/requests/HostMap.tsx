import { useCallback, useEffect } from "react"
import { MapContainer, Marker, Pane, TileLayer, useMap } from "react-leaflet"
import L, { type Map as LeafletMap } from "leaflet"
import "leaflet/dist/leaflet.css"
import type { PartnerLocation } from "@/data"
import type { HostCandidate } from "@/lib/host-finder"
import { TILE_ATTRIBUTION, TILE_MAX_ZOOM, TILE_URL } from "@/lib/map-tiles"

interface Props {
  requester: { name: string; location: PartnerLocation }
  /** The hosts shown in the list, in list order. */
  candidates: HostCandidate[]
  selectedId: string | null
  onSelect: (partnerId: string) => void
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

const hostIcon = (n: number, selected: boolean, tooSmall: boolean) =>
  L.divIcon({
    html: `<span class="host-pin${selected ? " is-selected" : ""}${tooSmall ? " is-too-small" : ""}">${n}</span>`,
    className: "",
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  })

// The square is anchored on the location; the label sits to its right.
const requesterIcon = (name: string) =>
  L.divIcon({
    html: `<span class="requester-marker"><span class="requester-pin"></span><span class="requester-label">Requester: ${escapeHtml(name)}</span></span>`,
    className: "",
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })

/** Fits the map to the requester and the hosts shown, again whenever "Show more" adds hosts. */
function FitShown({ points }: { points: [number, number][] }) {
  const map = useMap()
  const key = points.map((p) => p.join()).join(";")
  useEffect(() => {
    map.fitBounds(L.latLngBounds(points), { paddingTopLeft: [56, 40], paddingBottomRight: [40, 40], maxZoom: 11 })
    // Only when the set of points changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map])
  return null
}

/**
 * The requesting partner (a labeled square) and numbered hosts (circles, numbered like the list;
 * dashed when too small). The requester sits in its own pane below the pins, so its label can
 * never cover a pin. Pins aren't tab stops: the list is the keyboard and screen reader path.
 */
export default function HostMap({ requester, candidates, selectedId, onSelect }: Props) {
  const nameMap = useCallback(
    (map: LeafletMap | null) => {
      const el = map?.getContainer()
      if (!el) return
      el.setAttribute("role", "region")
      el.setAttribute(
        "aria-label",
        `Map of ${requester.name} and ${candidates.length} candidate hosts. The same hosts are listed below the map. Use arrow keys to pan, plus and minus to zoom.`,
      )
    },
    [requester.name, candidates.length],
  )
  const points: [number, number][] = [
    [requester.location.lat, requester.location.lng],
    ...candidates.map((c) => [c.location.lat, c.location.lng] as [number, number]),
  ]

  return (
    <div className="partner-map isolate overflow-hidden rounded-lg border">
      <MapContainer ref={nameMap} center={points[0]} zoom={8} scrollWheelZoom={false} className="h-80 w-full">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={TILE_MAX_ZOOM} />
        <FitShown points={points} />
        {/* Leaflet's marker pane is at z-index 600; this one sits just below it. */}
        <Pane name="requester" style={{ zIndex: 590 }}>
          <Marker
            pane="requester"
            position={points[0]}
            icon={requesterIcon(requester.name)}
            keyboard={false}
            interactive={false}
          />
        </Pane>
        {candidates.map((c, i) => (
          <Marker
            key={c.partner.id}
            position={[c.location.lat, c.location.lng]}
            icon={hostIcon(i + 1, c.partner.id === selectedId, !c.fits)}
            keyboard={false}
            title={`${i + 1}. ${c.partner.name}${c.fits ? "" : " (too small)"}`}
            zIndexOffset={c.partner.id === selectedId ? 900 : 0}
            eventHandlers={{ click: () => onSelect(c.partner.id) }}
          />
        ))}
      </MapContainer>
    </div>
  )
}
