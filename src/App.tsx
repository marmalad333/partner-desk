import { Route, Routes } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { CrmProvider } from "@/state/crm"
import AppShell from "@/components/app/AppShell"
import { NAV_ITEMS } from "@/config/nav"
import Landing from "@/pages/Landing"
import Before from "@/pages/Before"
import Dashboard from "@/pages/Dashboard"
import Partners from "@/pages/Partners"
import Requests from "@/pages/Requests"
import MapPage from "@/pages/MapPage"
import Events from "@/pages/Events"
import Pipeline from "@/pages/Pipeline"
import ThisWeek from "@/pages/ThisWeek"
import RequestView from "@/pages/RequestView"
import PartnerProfilePage from "@/pages/PartnerProfilePage"
import Placeholder from "@/pages/Placeholder"
import NotFound from "@/pages/NotFound"

const BUILT: Record<string, React.ReactNode> = {
  "/dashboard": <Dashboard />,
  "/partners": <Partners />,
  "/requests": <Requests />,
  "/map": <MapPage />,
  "/events": <Events />,
  "/pipeline": <Pipeline />,
  "/this-week": <ThisWeek />,
}

export default function App() {
  return (
    <TooltipProvider>
      <CrmProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/before" element={<Before />} />
          <Route element={<AppShell />}>
            {NAV_ITEMS.map((item) => (
              <Route
                key={item.path}
                path={item.path}
                element={BUILT[item.path] ?? <Placeholder item={item} />}
              />
            ))}
            <Route path="/partners/:id" element={<PartnerProfilePage />} />
            <Route path="/requests/:id" element={<RequestView />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster position="bottom-right" />
      </CrmProvider>
    </TooltipProvider>
  )
}
