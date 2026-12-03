import { useCallback } from "react"
import toast from "react-hot-toast"

import type { HackathonEvent } from "~/features/events/types"
import { useUpdatePublishedEvent } from "~/hooks/useEvents"
import { Switch } from "~/shadcn/ui/switch"

import WorkspaceCard from "../../../components/WorkspaceCard"

interface ParticipantInvitesCardProps {
  event: HackathonEvent
}

export default function ParticipantInvitesCard({ event }: ParticipantInvitesCardProps) {
  const updateEvent = useUpdatePublishedEvent()

  const handleToggle = useCallback(
    (participantInvitations: boolean) => {
      updateEvent.mutate(
        { id: event.id, patch: { participantInvitations } },
        {
          onSuccess: () => toast.success("Team invitation settings updated"),
          onError: (error) => toast.error(error.message),
        },
      )
    },
    [event.id, updateEvent],
  )

  if (!event.allowTeams) {
    return null
  }

  return (
    <WorkspaceCard
      title="Participant team invitations"
      description="Let approved team owners invite people to join their team in this event.">
      <Switch
        aria-label="Allow participant team invitations"
        checked={event.participantInvitations}
        disabled={updateEvent.isPending}
        onCheckedChange={handleToggle}
      />
    </WorkspaceCard>
  )
}
