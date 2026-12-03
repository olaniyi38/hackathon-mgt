import { useCallback, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { HackathonEvent } from "~/features/events/types"
import { formatUtcTimestamp } from "~/features/events/deadlines"
import { participantKeys } from "~/features/participant/routes"
import {
  getParticipantPublication,
  publishParticipantResults,
} from "~/services/participant/results"
import { Button } from "~/shadcn/ui/button"
import { Checkbox } from "~/shadcn/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/shadcn/ui/dialog"
import WorkspaceCard from "../../../components/WorkspaceCard"
import styles from "./styles.module.css"

export default function ParticipantPublicationCard({ event }: { event: HackathonEvent }) {
  const client = useQueryClient()
  const queryKey = participantKeys.publication(event.id)
  const publication = useQuery({ queryKey, queryFn: () => getParticipantPublication(event.id) })
  const [open, setOpen] = useState(false)
  const [shareFeedback, setShareFeedback] = useState(false)
  const publish = useMutation({
    mutationFn: () => publishParticipantResults(event.id, shareFeedback),
    onSuccess: (at) => {
      client.setQueryData(queryKey, at)
      client.invalidateQueries({ queryKey: participantKeys.results(event.id) })
      client.invalidateQueries({ queryKey: participantKeys.notifications })
      setOpen(false)
    },
  })
  const handleOpen = useCallback(() => {
    setShareFeedback(false)
    publish.reset()
    setOpen(true)
  }, [publish])
  const handleFeedback = useCallback((checked: boolean) => {
    setShareFeedback(checked)
  }, [])
  const handlePublish = useCallback(() => {
    if (event.scoresReleasedAt && !publication.data) {
      publish.mutate()
    }
  }, [event.scoresReleasedAt, publication.data, publish])
  const description = publication.data
    ? `Published ${formatUtcTimestamp(publication.data, "MMM d, yyyy")}. Approved participants can view their outcome.`
    : event.scoresReleasedAt
      ? "Share the winner and finalists with participants after reviewing the leaderboard."
      : "Release scores before publishing participant outcomes."

  return (
    <WorkspaceCard
      title="Participant results"
      description={description}
      action={
        !publication.data && (
          <Button
            type="button"
            disabled={!event.scoresReleasedAt || publication.isPending || publication.isError}
            onClick={handleOpen}>
            Publish results
          </Button>
        )
      }>
      {publication.isError && <p role="alert">Could not check publication status.</p>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Publish participant results?</DialogTitle>
          <DialogDescription>
            The first-place project is the winner, and the next two are finalists. Participants see
            their own outcome. Only feedback judges write for participants is shared if you enable
            it.
          </DialogDescription>
          <label className={styles.feedback}>
            <Checkbox checked={shareFeedback} onCheckedChange={handleFeedback} />
            Share written judge feedback
          </label>
          {publish.error && <p role="alert">{publish.error.message}</p>}
          <Button type="button" onClick={handlePublish} disabled={publish.isPending}>
            Confirm publication
          </Button>
        </DialogContent>
      </Dialog>
    </WorkspaceCard>
  )
}
