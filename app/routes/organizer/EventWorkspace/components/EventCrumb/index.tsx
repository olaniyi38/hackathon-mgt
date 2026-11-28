import { useEventQuery } from "~/hooks/useEvents"

const FALLBACK_LABEL = "Event"

interface EventCrumbProps {
  eventId: string | undefined
}

export default function EventCrumb({ eventId }: EventCrumbProps) {
  const eventQuery = useEventQuery(eventId)
  return <>{eventQuery.data?.name ?? FALLBACK_LABEL}</>
}
