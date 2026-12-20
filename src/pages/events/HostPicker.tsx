import { useMemo, useState } from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import type { Partner } from "@/data"
import TierBadge from "@/components/app/TierBadge"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useCrm } from "@/state/crm"

interface Props {
  value: string | null
  onChange: (partnerId: string) => void
  /** id, aria-invalid and aria-describedby come from FormField. */
  id?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
}

/** Searchable partner list: partners with event space first, then the rest. */
export default function HostPicker({ value, onChange, ...field }: Props) {
  const { partners, partnerById } = useCrm()
  const [open, setOpen] = useState(false)
  const [withSpace, others] = useMemo(() => {
    const sorted = [...partners].sort((a, b) => a.name.localeCompare(b.name))
    return [sorted.filter((p) => p.services.hasEventSpace), sorted.filter((p) => !p.services.hasEventSpace)]
  }, [partners])
  const selected = value ? partnerById.get(value) : undefined

  const item = (p: Partner) => (
    <CommandItem
      key={p.id}
      value={`${p.name} ${p.city} region ${p.region}`}
      onSelect={() => {
        onChange(p.id)
        setOpen(false)
      }}
    >
      <Check aria-hidden="true" className={p.id === value ? "opacity-100" : "opacity-0"} />
      <span className="flex flex-col">
        <span>{p.name}</span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <TierBadge tier={p.tier} />
          <span>Region {p.region} · {p.city}</span>
        </span>
      </span>
    </CommandItem>
  )

  return (
    // Not modal: the side panel stays usable and nothing blocks the page.
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button
          {...field}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className={selected ? "truncate" : "truncate text-muted-foreground"}>
            {selected ? selected.name : "Choose a partner"}
          </span>
          <ChevronsUpDown aria-hidden="true" className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="Choose a host partner"
        className="w-(--radix-popover-trigger-width) p-0"
      >
        <Command>
          <CommandInput placeholder="Search by name, city, or region" />
          <CommandList>
            <CommandEmpty>No partner matches.</CommandEmpty>
            <CommandGroup heading="With event space">{withSpace.map(item)}</CommandGroup>
            <CommandGroup heading="Other partners">{others.map(item)}</CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
