import type { MemberRole } from "~/features/people/types"

export type PreviewRole = "organizer" | "participant" | "judge"

export interface PreviewMetric {
  label: string
  value: string
  fillPercent: number
}

export interface PreviewChecklistItem {
  label: string
  status: string
}

export interface PreviewTab {
  id: PreviewRole
  label: string
  panelTitle: string
  badge: string
  subtitle: string
  summaryStats: { label: string; value: string }[]
  progressHeading: string
  metrics: PreviewMetric[]
  checklist: PreviewChecklistItem[]
  actionLabel: string
  targetPath: string
  staffRole?: MemberRole
}

export interface WorkflowStage {
  step: string
  title: string
  summary: string
  detail: string
}

export interface RoleOffering {
  id: PreviewRole
  title: string
  audience: string
  description: string
  capabilities: string[]
  ctaLabel: string
  targetPath: string
  staffRole?: MemberRole
}

export const HERO_HIGHLIGHTS: string[] = [
  "Guided 6-step event setup",
  "Weighted rubrics & blind-ready queues",
  "Self-serve teams & project submissions",
]

export const PREVIEW_TABS: PreviewTab[] = [
  {
    id: "organizer",
    label: "Organizers",
    panelTitle: "Climate Data Challenge",
    badge: "Code: CLIMATE-26",
    subtitle: "Track applications, teams, and judging completion from one workspace.",
    summaryStats: [
      { label: "Applications", value: "48" },
      { label: "Teams formed", value: "12" },
      { label: "Submissions", value: "9" },
    ],
    progressHeading: "Judging rubric weights",
    metrics: [
      { label: "Impact", value: "40%", fillPercent: 80 },
      { label: "Execution", value: "35%", fillPercent: 70 },
      { label: "Originality", value: "25%", fillPercent: 50 },
    ],
    checklist: [
      { label: "Event code & public invite link active", status: "Ready" },
      { label: "All 9 submissions assigned to judges", status: "Assigned" },
    ],
    actionLabel: "Explore organizer dashboard",
    targetPath: "/dashboard",
    staffRole: "organizer",
  },
  {
    id: "participant",
    label: "Participants",
    panelTitle: "Team Aurora",
    badge: "3 of 4 members",
    subtitle: "Apply once, invite teammates by link, and ship your demo before cutoff.",
    summaryStats: [
      { label: "Application", value: "Accepted" },
      { label: "Teammates", value: "3 / 4" },
      { label: "Submission", value: "Drafting" },
    ],
    progressHeading: "Event readiness",
    metrics: [
      { label: "Profile & eligibility verified", value: "100%", fillPercent: 100 },
      { label: "Team & repository linked", value: "75%", fillPercent: 75 },
    ],
    checklist: [
      { label: "Invite link copied for backend engineer", status: "Pending" },
      { label: "Event documentation & API keys", status: "Unlocked" },
    ],
    actionLabel: "Open participant portal",
    targetPath: "/participant",
  },
  {
    id: "judge",
    label: "Judges",
    panelTitle: "SolarGrid Forecast",
    badge: "2 of 5 scored",
    subtitle: "Review project links and score each weighted criterion without noise.",
    summaryStats: [
      { label: "Assigned", value: "5" },
      { label: "Completed", value: "2" },
      { label: "Weighted score", value: "8.65" },
    ],
    progressHeading: "Current scorecard",
    metrics: [
      { label: "Impact (40%)", value: "9 / 10", fillPercent: 90 },
      { label: "Execution (35%)", value: "8 / 10", fillPercent: 80 },
      { label: "Originality (25%)", value: "9 / 10", fillPercent: 90 },
    ],
    checklist: [
      { label: "GitHub repository & live demo attached", status: "Verified" },
      { label: "Private judge notes saved automatically", status: "Saved" },
    ],
    actionLabel: "Open judging queue",
    targetPath: "/assignments",
    staffRole: "judge",
  },
]

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    step: "01",
    title: "Configure & publish",
    summary: "Launch a structured hackathon in minutes, not weeks.",
    detail:
      "Define tracks, eligibility rules, custom application questions, deadlines, and weighted judging criteria—then publish a shareable join code.",
  },
  {
    step: "02",
    title: "Apply, team up & ship",
    summary: "Give builders one clear path from invite to submission.",
    detail:
      "Participants join with your event code, submit applications, form teams via invite links, access docs or API keys, and attach demos before lock.",
  },
  {
    step: "03",
    title: "Score & release results",
    summary: "Turn judging day from spreadsheet chaos into verified rankings.",
    detail:
      "Distribute submissions across your judging panel, monitor scoring progress live, and release final standings only when every scorecard is complete.",
  },
]

export const ROLE_OFFERINGS: RoleOffering[] = [
  {
    id: "organizer",
    title: "Organizers & Admins",
    audience: "Command center for event leads",
    description:
      "Run multi-event workspaces with role-based access, applicant filtering, team oversight, and instant visibility into what needs attention.",
    capabilities: [
      "6-step guided event builder with live readiness checks",
      "Applicant review queue with team & solo filtering",
      "One-click judge assignment and score release control",
    ],
    ctaLabel: "Open organizer workspace",
    targetPath: "/dashboard",
    staffRole: "admin",
  },
  {
    id: "participant",
    title: "Participants",
    audience: "Focused portal for builders",
    description:
      "Keep every hackathon in one account—from entering an event code and finding a team to submitting a polished project and viewing results.",
    capabilities: [
      "Join active challenges directly with an event code",
      "Create teams and share invite links with teammates",
      "Submit repositories, pitch decks, docs, and demos",
    ],
    ctaLabel: "Enter participant portal",
    targetPath: "/participant",
  },
  {
    id: "judge",
    title: "Judges",
    audience: "Distraction-free evaluation queue",
    description:
      "See every assigned submission in one queue, inspect project deliverables side by side, and score against clear weighted criteria.",
    capabilities: [
      "Dedicated assignment queue sorted by completion state",
      "Live weighted score calculation across criteria",
      "Built-in private feedback and scoring notes",
    ],
    ctaLabel: "View judge assignments",
    targetPath: "/assignments",
    staffRole: "judge",
  },
]

/**
 * Computes the next preview tab ID when navigating tabs via arrow keys.
 * @param current - Currently active preview role.
 * @param offset - Step direction (-1 for previous, 1 for next).
 * @return The target preview role ID.
 */
export function getNextPreviewRole(current: PreviewRole, offset: -1 | 1): PreviewRole {
  const index = PREVIEW_TABS.findIndex((tab) => tab.id === current)
  const safeIndex = index === -1 ? 0 : index
  const nextIndex = (safeIndex + offset + PREVIEW_TABS.length) % PREVIEW_TABS.length
  return PREVIEW_TABS[nextIndex].id
}
