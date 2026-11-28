import { useOutletContext } from "react-router"

import type { HackathonEvent } from "~/features/events/types"

export interface WorkspaceContext {
  event: HackathonEvent
  now: Date
}

/**
 * Reads the event the workspace layout loaded.
 * @return The event and the current moment.
 */
export function useWorkspaceEvent(): WorkspaceContext {
  return useOutletContext<WorkspaceContext>()
}
