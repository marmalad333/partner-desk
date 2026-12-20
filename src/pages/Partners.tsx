import { useState } from "react"
import { partners } from "@/data"
import PageHeader from "@/components/app/PageHeader"
import PartnerTable from "@/pages/dashboard/PartnerTable"

export default function Partners() {
  // "Now" is fixed for the life of the page so relative dates don't shift between renders.
  const [now] = useState(() => new Date())
  return (
    <>
      <PageHeader title="Partners">
        <p className="text-muted-foreground tabular-nums">{partners.length} partners in the network</p>
      </PageHeader>
      <PartnerTable now={now} />
    </>
  )
}
