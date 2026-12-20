import { Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * An email address on one line. A long one is cut off with an ellipsis (never broken mid-word);
 * the full address shows on hover and on keyboard focus, selecting the text copies all of it,
 * and the Copy button copies it in one step.
 */
export default function EmailLink({ email, name }: { email: string; name: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      toast.success("Email copied", { description: email })
    } catch {
      toast.error("Couldn't copy", { description: "Select the address and copy it instead." })
    }
  }

  return (
    <span className="flex min-w-0 items-center gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={`mailto:${email}`}
            className="min-w-0 truncate rounded-sm text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/75"
          >
            {email}
          </a>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="start">
          {email}
        </TooltipContent>
      </Tooltip>
      <Button
        variant="ghost"
        size="icon-xs"
        className="shrink-0"
        aria-label={`Copy ${name}'s email address`}
        onClick={copy}
      >
        <Copy aria-hidden="true" />
      </Button>
    </span>
  )
}
