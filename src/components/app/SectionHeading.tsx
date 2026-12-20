import { forwardRef, type ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

type Props = { id: string; icon: LucideIcon; children: ReactNode }

/**
 * Section title (16px semibold) with a Lucide icon. tabIndex -1 so summary cards can move focus here.
 */
const SectionHeading = forwardRef<HTMLHeadingElement, Props>(function SectionHeading(
  { id, icon: Icon, children },
  ref,
) {
  return (
    <h2
      id={id}
      ref={ref}
      tabIndex={-1}
      className="flex scroll-mt-4 items-center gap-2 rounded-sm text-base font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/75"
    >
      <Icon aria-hidden="true" className="size-4 text-primary" />
      {children}
    </h2>
  )
})

export default SectionHeading
