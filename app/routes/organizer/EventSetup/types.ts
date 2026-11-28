import type { HackathonEvent } from "~/features/events/types"
import type { EventDraftPatch } from "~/services/events"

/** Props every wizard step receives from the `EventSetup` shell. */
export interface StepProps {
  event: HackathonEvent
  /** Applies a patch to the draft; the shell saves it automatically. */
  onChange: (patch: EventDraftPatch) => void
  /** True when errors should show for fields the organizer has not touched yet. */
  showAllErrors: boolean
  /** Saves any pending edits and resolves once they are stored. */
  flushPending: () => Promise<void>
  /** Tells the shell a publish is under way so it routes to the success page, not the overview. */
  onPublishingChange: (isPublishing: boolean) => void
}
