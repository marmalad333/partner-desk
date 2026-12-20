import { useCallback, useMemo, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { List, MapIcon } from "lucide-react"
import { locationFor, TIERS } from "@/data"
import PageHeader from "@/components/app/PageHeader"
import TierShape from "@/components/app/TierShape"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  filtersFromParams,
  filtersToParams,
  languageOptions,
  matchesFilters,
  NO_FILTERS,
  toRows,
  type PartnerFilters,
} from "@/lib/partner-table"
import AllPartnersMap, { type MapPoint } from "@/pages/map/AllPartnersMap"
import PartnerPinCard from "@/pages/map/PartnerPinCard"
import PartnerFilterBar from "@/pages/partners/PartnerFilterBar"
import PartnerGrid from "@/pages/partners/PartnerGrid"
import { useCrm } from "@/state/crm"

type View = "map" | "list"

export default function MapPage() {
  const [now] = useState(() => new Date())
  const { partners, partnerById } = useCrm()
  // Filters and view live in the URL, so switching views and coming back keeps them.
  const [params, setParams] = useSearchParams()
  const filters = filtersFromParams(params)
  const view: View = params.get("view") === "list" ? "list" : "map"
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const mapWrap = useRef<HTMLDivElement>(null)

  const languages = useMemo(() => languageOptions(partners), [partners])
  const visible = useMemo(() => partners.filter((p) => matchesFilters(p, filters)), [partners, filters])
  const points = useMemo(
    () =>
      visible.flatMap((partner): MapPoint[] => {
        const location = locationFor(partner.id)
        return location ? [{ partner, location }] : []
      }),
    [visible],
  )
  const rows = useMemo(() => toRows(visible, now), [visible, now])
  // A partner filtered out of view has no card.
  const selected = selectedId && visible.some((p) => p.id === selectedId) ? partnerById.get(selectedId) : undefined

  function setFilters(f: PartnerFilters) {
    setParams(filtersToParams(f, params), { replace: true })
  }
  function setView(v: View) {
    const next = new URLSearchParams(params)
    if (v === "list") next.set("view", "list")
    else next.delete("view")
    setParams(next, { replace: true })
  }
  const select = useCallback((id: string | null) => setSelectedId(id), [])
  function closeCard() {
    setSelectedId(null)
    // Back to the map, where the pin was.
    mapWrap.current?.querySelector<HTMLElement>(".leaflet-container")?.focus()
  }

  const clearButton = (
    <Button variant="outline" size="sm" className="w-fit" onClick={() => setFilters(NO_FILTERS)}>
      Clear filters
    </Button>
  )

  return (
    <>
      <PageHeader title="Map">
        <p className="text-muted-foreground">Every partner in the network, by tier. Click a pin for details.</p>
      </PageHeader>

      <section aria-label="Partner map" className="flex min-h-0 flex-1 flex-col gap-4">
        <PartnerFilterBar filters={filters} onChange={setFilters} languages={languages} />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ToggleGroup
            type="single"
            variant="outline"
            value={view}
            onValueChange={(v) => v && setView(v as View)}
            aria-label="View"
          >
            <ToggleGroupItem value="map" className="px-3">
              <MapIcon aria-hidden="true" />
              Map
            </ToggleGroupItem>
            <ToggleGroupItem value="list" className="px-3">
              <List aria-hidden="true" />
              List view
            </ToggleGroupItem>
          </ToggleGroup>
          <p className="text-muted-foreground tabular-nums" aria-live="polite">
            Showing {visible.length} of {partners.length} partners
          </p>
          {view === "map" && (
            <ul aria-label="Legend" className="flex flex-wrap gap-x-4 gap-y-1">
              {TIERS.map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <TierShape tier={t} />
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>

        {view === "map" ? (
          <>
            <p className="-mt-2 text-muted-foreground">
              Pins aren't in the Tab order. Use List view to reach every partner with the keyboard.
            </p>
            {/* isolate: Leaflet's panes use z-index 400+, which would otherwise cover side panels. */}
            <div
              ref={mapWrap}
              className="partner-map relative isolate flex min-h-96 flex-1 overflow-hidden rounded-lg border"
            >
              <AllPartnersMap
                points={points}
                selectedId={selected ? selected.id : null}
                onSelect={select}
                label={`Map of ${points.length} partners. Same partners as List view. Use arrow keys to pan, plus and minus to zoom.`}
              />
              {selected && <PartnerPinCard partner={selected} onClose={closeCard} />}
              {points.length === 0 && (
                <div className="absolute inset-x-3 bottom-3 z-1000 flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card ring-1 ring-border sm:right-auto sm:w-80">
                  <p>No partners match these filters.</p>
                  {clearButton}
                </div>
              )}
            </div>
          </>
        ) : (
          <PartnerGrid
            rows={rows}
            label="Partners on the map, as a table"
            empty={
              <div className="flex flex-col gap-3">
                <p>No partners match these filters.</p>
                {clearButton}
              </div>
            }
          />
        )}
      </section>
    </>
  )
}
