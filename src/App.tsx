import { Route, Routes } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import Landing from "@/pages/Landing"
import Before from "@/pages/Before"
import Dashboard from "@/pages/Dashboard"
import NotFound from "@/pages/NotFound"

export default function App() {
  return (
    <TooltipProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/before" element={<Before />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  )
}
