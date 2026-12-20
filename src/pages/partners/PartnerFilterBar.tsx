import { useId } from "react"
import { REGIONS, TIERS, TRAINING_STATUSES } from "@/data"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { NO_FILTERS, activeFilterCount, type PartnerFilters } from "@/lib/partner-table"

interface Props {
  filters: PartnerFilters
  onChange: (f: PartnerFilters) => void
  languages: string[]
}

function FilterSelect({
  label,
  value,
  onValueChange,
  options,
}: {
  label: string
  value: string
  onValueChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="any">Any</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export default function PartnerFilterBar({ filters, onChange, languages }: Props) {
  const set = <K extends keyof PartnerFilters>(key: K, value: PartnerFilters[K]) =>
    onChange({ ...filters, [key]: value })
  const active = activeFilterCount(filters)

  return (
    <fieldset className="flex flex-wrap items-end gap-x-4 gap-y-3">
      <legend className="sr-only">Filter partners</legend>
      <FilterSelect
        label="Tier"
        value={filters.tier}
        onValueChange={(v) => set("tier", v as PartnerFilters["tier"])}
        options={TIERS.map((t) => ({ value: t, label: t }))}
      />
      <FilterSelect
        label="Region"
        value={filters.region}
        onValueChange={(v) => set("region", v)}
        options={REGIONS.map((r) => ({ value: String(r), label: `Region ${r}` }))}
      />
      <FilterSelect
        label="Training"
        value={filters.training}
        onValueChange={(v) => set("training", v as PartnerFilters["training"])}
        options={TRAINING_STATUSES.map((t) => ({ value: t, label: t }))}
      />
      <FilterSelect
        label="Language"
        value={filters.language}
        onValueChange={(v) => set("language", v)}
        options={languages.map((l) => ({ value: l, label: l }))}
      />
      <div className="flex h-8 items-center gap-4">
        <div className="flex items-center gap-2">
          <Checkbox
            id="filter-event-space"
            checked={filters.eventSpace}
            onCheckedChange={(c) => set("eventSpace", c === true)}
          />
          <Label htmlFor="filter-event-space" className="font-normal">
            Has event space
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="filter-computers"
            checked={filters.computers}
            onCheckedChange={(c) => set("computers", c === true)}
          />
          <Label htmlFor="filter-computers" className="font-normal">
            Has computers
          </Label>
        </div>
      </div>
      {/* Always rendered (aria-disabled, not removed) so focus isn't lost after clearing. */}
      <Button
        variant="ghost"
        size="sm"
        className="h-8 aria-disabled:opacity-50"
        aria-disabled={active === 0}
        onClick={() => active > 0 && onChange(NO_FILTERS)}
      >
        Clear filters{active > 0 && ` (${active})`}
      </Button>
    </fieldset>
  )
}
