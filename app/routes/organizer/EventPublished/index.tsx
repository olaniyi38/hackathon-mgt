import { useQuery } from "@tanstack/react-query"
import { Check, Copy, Link as LinkIcon } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import { Link, Navigate, useParams } from "react-router"

import QueryError from "~/components/QueryError"
import { getParticipantJoinUrl, participantKeys } from "~/features/participant/routes"
import { getParticipantJoinCode } from "~/services/participant/shared"
import { useCompanyQuery } from "~/hooks/useCompany"
import { getSetupPath, useEventQuery } from "~/hooks/useEvents"
import { Button } from "~/shadcn/ui/button"
import { Skeleton } from "~/shadcn/ui/skeleton"

import EventPreviewCard from "../EventSetup/components/EventPreviewCard"
import styles from "./styles.module.css"

const ICON_SIZE = 16
const COPIED_RESET_MS = 2000
const COPY_SUCCESS_MESSAGE = "Link copied"
const COPY_ERROR_MESSAGE = "Couldn't copy the link. Copy it manually."
const LOAD_ERROR_MESSAGE = "We couldn't load this event."
const EVENTS_PATH = "/events"
const SETUP_FIRST_STEP = "details"

export default function EventPublished() {
  const { eventId } = useParams()
  const eventQuery = useEventQuery(eventId)
  const companyQuery = useCompanyQuery()
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<number | undefined>(undefined)
  const event = eventQuery.data
  const company = companyQuery.data
  const joinCode = useQuery({
    queryKey: participantKeys.joinCode(eventId ?? ""),
    queryFn: () => getParticipantJoinCode(eventId ?? ""),
    enabled: Boolean(event?.publishedAt),
  })
  const publicUrl = joinCode.data
    ? getParticipantJoinUrl(window.location.origin, joinCode.data)
    : ""

  useEffect(() => {
    return () => {
      window.clearTimeout(resetTimer.current)
    }
  }, [])

  const handleCopy = useCallback(() => {
    if (!publicUrl) {
      return
    }

    navigator.clipboard
      .writeText(publicUrl)
      .then(() => {
        toast.success(COPY_SUCCESS_MESSAGE)
        setCopied(true)
        window.clearTimeout(resetTimer.current)
        resetTimer.current = window.setTimeout(() => {
          setCopied(false)
        }, COPIED_RESET_MS)
      })
      .catch(() => {
        toast.error(COPY_ERROR_MESSAGE)
      })
  }, [publicUrl])

  if (eventQuery.isError || companyQuery.isError) {
    return <QueryError message={LOAD_ERROR_MESSAGE} onRetry={eventQuery.refetch} />
  }

  if (!event || !company) {
    return <Skeleton className={styles.skeleton} />
  }

  if (!event.publishedAt) {
    return <Navigate to={getSetupPath(event.id, SETUP_FIRST_STEP)} replace />
  }

  const copyLabel = copied ? "Copied" : "Copy"
  const linkLabel = joinCode.isError ? "Join link unavailable" : "Loading join link…"

  return (
    <div className={styles.card}>
      <span className={styles.badge}>
        <Check size={ICON_SIZE + 8} aria-hidden="true" />
      </span>
      <h1 className={styles.title}>Your event is live</h1>
      <p className={styles.text}>
        {event.name} is published. Share the event page when you’re ready to welcome applicants.
      </p>
      <div className={styles.linkField}>
        <LinkIcon size={ICON_SIZE} className={styles.linkIcon} aria-hidden="true" />
        <span className={styles.url}>{publicUrl || linkLabel}</span>
        <Button
          type="button"
          variant="outline"
          className={styles.copy}
          disabled={!publicUrl}
          onClick={handleCopy}>
          <Copy size={ICON_SIZE - 2} aria-hidden="true" />
          {copyLabel}
        </Button>
      </div>
      <div className={styles.preview}>
        <EventPreviewCard event={event} company={company} variant="published" />
      </div>
      <div className={styles.actions}>
        <Link to={EVENTS_PATH} className={styles.back}>
          Back to events
        </Link>
        <Link to={`${EVENTS_PATH}/${event.id}`} className={styles.overview}>
          Go to event overview
        </Link>
      </div>
    </div>
  )
}
