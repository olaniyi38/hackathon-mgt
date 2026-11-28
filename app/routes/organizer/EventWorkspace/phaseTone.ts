import type { StatusPillTone } from "~/components/StatusPill"
import type { EventPhase } from "~/features/events/phase"

export const PHASE_TONES: Record<EventPhase, StatusPillTone> = {
  draft: "neutral",
  applications_open: "info",
  submissions_open: "info",
  judging: "warning",
  results_pending: "warning",
  results_announced: "success",
}
