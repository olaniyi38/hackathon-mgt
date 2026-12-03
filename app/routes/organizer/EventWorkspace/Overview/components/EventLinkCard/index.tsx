import { useCallback, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Copy, Link as LinkIcon } from "lucide-react"
import toast from "react-hot-toast"

import type { HackathonEvent } from "~/features/events/types"
import { getParticipantJoinUrl, participantKeys } from "~/features/participant/routes"
import {
  getParticipantJoinCode,
  regenerateParticipantJoinCode,
} from "~/services/participant/shared"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/shadcn/ui/alert-dialog"
import { Button } from "~/shadcn/ui/button"
import styles from "./styles.module.css"

const ICON_SIZE = 16

interface EventLinkCardProps {
  event: HackathonEvent
}

/**
 * Copies a share value and reports clipboard errors without hiding the value.
 * @param value - Link or code to copy.
 * @param label - Name of the copied value.
 * @return A promise that settles after the feedback is shown.
 */
function copyValue(value: string, label: string): Promise<void> {
  return Promise.resolve()
    .then(() => navigator.clipboard.writeText(value))
    .then(() => {
      toast.success(`${label} copied`)
    })
    .catch(() => {
      toast.error(`Couldn't copy the ${label.toLowerCase()}. Select it to copy manually.`)
    })
}

export default function EventLinkCard({ event }: EventLinkCardProps) {
  const client = useQueryClient()
  const [rotationOpen, setRotationOpen] = useState(false)
  const queryKey = participantKeys.joinCode(event.id)
  const codeQuery = useQuery({
    queryKey,
    queryFn: () => getParticipantJoinCode(event.id),
    enabled: Boolean(event.publishedAt),
  })
  const rotation = useMutation({
    mutationFn: () => regenerateParticipantJoinCode(event.id),
    onSuccess: (nextCode) => {
      setRotationOpen(false)
      client.invalidateQueries({ queryKey: participantKeys.all })
      client.setQueryData(queryKey, nextCode)
      toast.success("Join code regenerated")
    },
    onError: () => {
      toast.error("Couldn't regenerate the join code.")
    },
  })
  const code = codeQuery.data
  const address = code ? getParticipantJoinUrl(window.location.origin, code) : ""
  const handleCopyLink = useCallback(() => copyValue(address, "Link"), [address])
  const handleCopyCode = useCallback(() => {
    if (code) {
      return copyValue(code, "Code")
    }
  }, [code])
  const handleRotate = useCallback(() => {
    rotation.mutate()
  }, [rotation])

  return (
    <section className={styles.card} aria-labelledby="event-page-title">
      <h2 id="event-page-title" className={styles.title}>
        Event join link
      </h2>
      <p className={styles.subtitle}>Share this link or code with participants.</p>
      {!event.publishedAt && (
        <p className={styles.subtitle}>Publish this event to share its join link.</p>
      )}
      {codeQuery.isLoading && (
        <p className={styles.subtitle} role="status">
          Loading the join link…
        </p>
      )}
      {codeQuery.isError && (
        <p className={styles.subtitle} role="alert">
          We couldn't load the join link.
        </p>
      )}
      {code && (
        <div className={styles.box}>
          <a className={styles.address} href={address} target="_blank" rel="noreferrer">
            <LinkIcon size={ICON_SIZE} aria-hidden="true" />
            <span className={styles.addressText}>{address}</span>
          </a>
          <p className={styles.address}>
            Event code <strong>{code}</strong>
          </p>
          <div className={styles.actions}>
            <Button type="button" variant="outline" onClick={handleCopyLink}>
              <Copy size={ICON_SIZE} aria-hidden="true" />
              Copy link
            </Button>
            <Button type="button" variant="outline" onClick={handleCopyCode}>
              Copy code
            </Button>
            <AlertDialog open={rotationOpen} onOpenChange={setRotationOpen}>
              <AlertDialogTrigger
                render={<Button type="button" variant="outline" disabled={rotation.isPending} />}>
                Regenerate code
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Regenerate this event code?</AlertDialogTitle>
                  <AlertDialogDescription>
                    The old link and code will stop working. Participants can still open their saved
                    applications.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction disabled={rotation.isPending} onClick={handleRotate}>
                    Regenerate code
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
    </section>
  )
}
