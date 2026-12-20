import { Link } from "react-router-dom"
import { HeartHandshake } from "lucide-react"

/** "Partner Desk" wordmark; links to the landing page. */
export default function Wordmark() {
  return (
    <Link
      to="/"
      className="flex w-fit items-center gap-2 rounded-sm text-base font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/75"
    >
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <HeartHandshake aria-hidden="true" className="size-4" />
      </span>
      Partner Desk
    </Link>
  )
}
