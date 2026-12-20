import { useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SidebarProvider, useSidebar } from "@/components/ui/sidebar"
import AppSidebar from "@/components/app/AppSidebar"
import Wordmark from "@/components/app/Wordmark"
import { NAV_ITEMS } from "@/config/nav"

/** Narrow screens: a top bar with the wordmark and a button that opens the nav in a Sheet. */
function MobileTopBar() {
  const { openMobile, setOpenMobile, mobileTriggerRef } = useSidebar()
  return (
    <header className="sticky top-0 z-10 flex h-12 items-center gap-2 border-b bg-card px-2 md:hidden">
      <Button
        ref={mobileTriggerRef}
        variant="ghost"
        size="icon"
        aria-label="Open navigation menu"
        aria-expanded={openMobile}
        onClick={() => setOpenMobile(true)}
      >
        <Menu aria-hidden="true" />
      </Button>
      <Wordmark />
    </header>
  )
}

export default function AppShell() {
  const { pathname } = useLocation()
  const page = NAV_ITEMS.find((n) => n.path === pathname)

  useEffect(() => {
    // Pages below a nav item (like a partner profile) set their own title.
    if (page) document.title = `${page.label} · Partner Desk`
  }, [page])

  return (
    // The sidebar is always open on wide screens: there's no control to collapse it, so none to get lost.
    <SidebarProvider open onOpenChange={() => {}}>
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </SidebarProvider>
  )
}
