import { useWorkspaceEvent } from "../context"
import DeveloperResourcesCard from "./components/DeveloperResourcesCard"
import DangerZoneCard from "./components/DangerZoneCard"
import EventDetailsCard from "./components/EventDetailsCard"
import JudgesCard from "./components/JudgesCard"
import ParticipantInvitesCard from "./components/ParticipantInvitesCard"
import styles from "./styles.module.css"

export default function EventSettings() {
  const { event, now } = useWorkspaceEvent()

  return (
    <div className={styles.page}>
      <EventDetailsCard key={event.updatedAt} event={event} now={now} />
      <JudgesCard key={`${event.updatedAt}-judges`} event={event} />
      <ParticipantInvitesCard event={event} />
      <DeveloperResourcesCard event={event} />
      <DangerZoneCard event={event} />
    </div>
  )
}
