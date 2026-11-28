export interface WorkspaceTab {
  label: string
  /** Path segment under `/events/:eventId`; empty for Overview. */
  segment: string
}

export const WORKSPACE_TABS: WorkspaceTab[] = [
  { label: "Overview", segment: "" },
  { label: "Applicants", segment: "applicants" },
  { label: "Teams", segment: "teams" },
  { label: "Submissions", segment: "submissions" },
  { label: "Judging", segment: "judging" },
  { label: "Results", segment: "results" },
  { label: "Settings", segment: "settings" },
]

/**
 * Builds the URL of a workspace tab.
 * @param eventId - Event id.
 * @param segment - Tab path segment.
 * @return Absolute path.
 */
export function getWorkspacePath(eventId: string, segment: string): string {
  return segment ? `/events/${eventId}/${segment}` : `/events/${eventId}`
}
