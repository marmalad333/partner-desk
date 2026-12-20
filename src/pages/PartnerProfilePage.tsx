import { useState } from "react"
import { useParams } from "react-router-dom"
import { GraduationCap, History, Pencil, UserPlus } from "lucide-react"
import type { Contact } from "@/data"
import { Button } from "@/components/ui/button"
import PartnerProfile from "@/pages/partners/PartnerProfile"
import AssignTrainingPanel from "@/pages/partners/actions/AssignTrainingPanel"
import ContactPanel from "@/pages/partners/actions/ContactPanel"
import LogActivityPanel from "@/pages/partners/actions/LogActivityPanel"
import { useCrm } from "@/state/crm"

type Panel = { kind: "log" } | { kind: "training" } | { kind: "contact"; contact?: Contact }

export default function PartnerProfilePage() {
  const { id = "" } = useParams()
  const partner = useCrm().partnerById.get(id)
  const [panel, setPanel] = useState<Panel | null>(null)
  // The contact being edited stays set while the panel animates closed, so its title doesn't flip.
  const [editing, setEditing] = useState<Contact | undefined>()
  // A new key each time a panel opens, so its form starts fresh.
  const [opened, setOpened] = useState(0)

  function open(p: Panel) {
    setOpened((n) => n + 1)
    if (p.kind === "contact") setEditing(p.contact)
    setPanel(p)
  }
  const onOpenChange = (o: boolean) => !o && setPanel(null)

  return (
    <>
      <PartnerProfile
        actions={{
          logActivity: (
            <Button onClick={() => open({ kind: "log" })} aria-haspopup="dialog">
              <History aria-hidden="true" />
              Log activity
            </Button>
          ),
          assignTraining: (
            <Button variant="outline" size="sm" onClick={() => open({ kind: "training" })} aria-haspopup="dialog" aria-label="Assign training">
              <GraduationCap aria-hidden="true" />
              Assign
            </Button>
          ),
          addContact: (
            <Button variant="outline" size="sm" onClick={() => open({ kind: "contact" })} aria-haspopup="dialog" aria-label="Add contact">
              <UserPlus aria-hidden="true" />
              Add
            </Button>
          ),
          editContact: (c) => (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Edit ${c.name}`}
              aria-haspopup="dialog"
              onClick={() => open({ kind: "contact", contact: c })}
            >
              <Pencil aria-hidden="true" />
              Edit
            </Button>
          ),
        }}
      />
      {partner && (
        <>
          <LogActivityPanel
            key={`log-${opened}`}
            partner={partner}
            open={panel?.kind === "log"}
            onOpenChange={onOpenChange}
          />
          <AssignTrainingPanel
            key={`training-${opened}`}
            partner={partner}
            open={panel?.kind === "training"}
            onOpenChange={onOpenChange}
          />
          <ContactPanel
            key={`contact-${opened}`}
            partner={partner}
            contact={editing}
            open={panel?.kind === "contact"}
            onOpenChange={onOpenChange}
          />
        </>
      )}
    </>
  )
}
