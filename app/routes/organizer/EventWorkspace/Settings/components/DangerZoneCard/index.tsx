import { useState } from "react"
import toast from "react-hot-toast"
import { useNavigate } from "react-router"

import ConfirmDialog from "~/components/ConfirmDialog"
import type { HackathonEvent } from "~/features/events/types"
import { useDeleteEvent } from "~/hooks/useEvents"
import { Button } from "~/shadcn/ui/button"

import WorkspaceCard from "../../../components/WorkspaceCard"
import styles from "./styles.module.css"

const EVENTS_PATH = "/events"
const DELETED_MESSAGE = "Event deleted"

interface DangerZoneCardProps {
  event: HackathonEvent
}

export default function DangerZoneCard({ event }: DangerZoneCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const navigate = useNavigate()
  const deleteEvent = useDeleteEvent()

  const handleOpen = () => {
    setConfirmOpen(true)
  }

  const handleConfirm = () => {
    deleteEvent
      .mutateAsync(event.id)
      .then(() => {
        toast.success(DELETED_MESSAGE)
        navigate(EVENTS_PATH)
      })
      .catch((error: Error) => {
        toast.error(error.message)
      })
  }

  return (
    <div className={styles.zone}>
      <WorkspaceCard
        title="Danger zone"
        description="Deleting an event cannot be undone."
        action={
          <Button type="button" variant="destructive" onClick={handleOpen}>
            Delete event
          </Button>
        }
      />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete ${event.name}?`}
        description="All applications, teams, submissions and scores for this event will be permanently deleted."
        confirmLabel="Delete event"
        tone="danger"
        pending={deleteEvent.isPending}
        onConfirm={handleConfirm}
      />
    </div>
  )
}
