import { useWorkspaceEvent } from "../context"
import DangerZoneCard from "./components/DangerZoneCard"
import EventDetailsCard from "./components/EventDetailsCard"
import JudgesCard from "./components/JudgesCard"
import styles from "./styles.module.css"

export default function EventSettings() {
  const { event, now } = useWorkspaceEvent()

  return (
    <div className={styles.page}>
      <EventDetailsCard key={event.updatedAt} event={event} now={now} />
      <JudgesCard key={`${event.updatedAt}-judges`} event={event} />
      <DangerZoneCard event={event} />
    </div>
  )
}
