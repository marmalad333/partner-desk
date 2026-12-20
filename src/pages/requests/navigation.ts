import { useLocation, useNavigate } from "react-router-dom"
import { requestHref } from "@/lib/links"

/** Where a request page was opened from, so its back link can return there. */
export interface RequestNavState {
  from?: string
  fromLabel?: string
}

/** History state on a list page: which request row to focus when coming back. */
export interface ListReturnState {
  focusRequest?: string
}

export const requestLinkId = (id: string) => `request-link-${id}`

const LABELS: Record<string, string> = { "/dashboard": "Today", "/requests": "Requests" }

/**
 * Opens a request page. First records the request on the current history entry, so coming
 * back (by the back link or the browser's Back button) focuses the same row.
 */
export function useOpenRequest() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  return (id: string) => {
    const here = pathname + search
    navigate(here, { replace: true, state: { focusRequest: id } satisfies ListReturnState })
    navigate(requestHref(id), {
      state: { from: here, fromLabel: LABELS[pathname] ?? "Requests" } satisfies RequestNavState,
    })
  }
}

/**
 * The request row to focus after coming back to a list, if any. Call done() once focused, so a
 * reload of the list doesn't move focus again.
 */
export function useArrivalFocus(): { focusId: string | null; done: () => void } {
  const location = useLocation()
  const navigate = useNavigate()
  const focusId = (location.state as ListReturnState | null)?.focusRequest ?? null
  return {
    focusId,
    done: () => navigate(location.pathname + location.search, { replace: true, state: null }),
  }
}

/** Link state for a request link outside the queues (a profile, a timeline): back returns here. */
export function useRequestLinkState(fromLabel: string): RequestNavState {
  const { pathname, search } = useLocation()
  return { from: pathname + search, fromLabel }
}
