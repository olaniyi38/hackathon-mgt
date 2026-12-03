import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { createBrowserRouter, Outlet } from "react-router"
import { RouterProvider } from "react-router/dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "react-hot-toast"

import "./app.css"
import RouteErrorBoundary from "./components/RouteErrorBoundary"
import { SessionProvider } from "./context/SessionContext"
import AppLayout from "./layouts/AppLayout"
import ParticipantLayout, { RequireParticipant } from "./layouts/ParticipantLayout"
import ParticipantHome from "./routes/participant/entry/Home"
import ParticipantJoin from "./routes/participant/entry/Join"
import ParticipantSignIn from "./routes/participant/entry/SignIn"
import ParticipantSwitcher from "./routes/participant/entry/Switcher"
import ParticipantApply from "./routes/participant/application/Apply"
import ParticipantEvent from "./routes/participant/application/Event"
import ParticipantTeam from "./routes/participant/team/Team"
import ParticipantInvite from "./routes/participant/team/Invite"
import ParticipantSubmission from "./routes/participant/submission/Submission"
import ParticipantProfilePage from "./routes/participant/account/Profile"
import ParticipantNotifications from "./routes/participant/account/Notifications"
import ParticipantResults from "./routes/participant/workspace/Results"
import {
  ParticipantDocumentation,
  ParticipantApiAccess,
} from "./routes/participant/workspace/Resources"
import Assignments from "./routes/judge/Assignments"
import ScoreSubmission from "./routes/judge/ScoreSubmission"
import CompanySettings from "./routes/organizer/CompanySettings"
import Dashboard from "./routes/organizer/Dashboard"
import EventCrumb from "./routes/organizer/EventWorkspace/components/EventCrumb"
import EventWorkspace from "./routes/organizer/EventWorkspace"
import EventPublished from "./routes/organizer/EventPublished"
import Events from "./routes/organizer/Events"
import EventSetup from "./routes/organizer/EventSetup"
import OrganizerAccess from "./routes/organizer/OrganizerAccess"
import Applicants from "./routes/organizer/EventWorkspace/Applicants"
import Teams from "./routes/organizer/EventWorkspace/Teams"
import Submissions from "./routes/organizer/EventWorkspace/Submissions"
import Judging from "./routes/organizer/EventWorkspace/Judging"
import Results from "./routes/organizer/EventWorkspace/Results"
import EventSettings from "./routes/organizer/EventWorkspace/Settings"
import SubmissionDetail from "./routes/organizer/EventWorkspace/SubmissionDetail"
import WorkspaceOverview from "./routes/organizer/EventWorkspace/Overview"
import NotFound from "./routes/shared/NotFound"
import type { MemberRole } from "./features/people/types"
import RequireRole from "./routes/shared/RequireRole"
import RoleHome from "./routes/shared/RoleHome"

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false } },
})

const TOAST_FONT_SIZE = "14px"

const EVENT_ROLES: MemberRole[] = ["admin", "organizer"]
const WORKSPACE_ADMIN_ROLES: MemberRole[] = ["admin"]
const JUDGE_ROLES: MemberRole[] = ["judge"]

/**
 * Root route element: gives every route access to the session, which needs the router.
 * @return The session provider wrapping the matched route.
 */
function RootLayout() {
  return (
    <SessionProvider>
      <Outlet />
    </SessionProvider>
  )
}

const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: RouteErrorBoundary,
    children: [
      { path: "/", Component: RoleHome },
      {
        Component: AppLayout,
        ErrorBoundary: RouteErrorBoundary,
        children: [
          {
            Component: () => <RequireRole roles={EVENT_ROLES} />,
            children: [
              { path: "dashboard", Component: Dashboard, handle: { crumb: "Dashboard" } },
              { path: "events", Component: Events, handle: { crumb: "Events" } },
              {
                path: "events/:eventId/setup/:stepId",
                Component: EventSetup,
                handle: { crumb: "Events / Create event" },
              },
              {
                path: "events/:eventId/published",
                Component: EventPublished,
                handle: { crumb: "Events / Create event" },
              },
              {
                path: "events/:eventId",
                Component: EventWorkspace,
                handle: { crumb: "Events", CrumbElement: EventCrumb },
                children: [
                  { index: true, Component: WorkspaceOverview },
                  { path: "applicants", Component: Applicants },
                  { path: "teams", Component: Teams },
                  { path: "submissions", Component: Submissions },
                  { path: "submissions/:submissionId", Component: SubmissionDetail },
                  { path: "judging", Component: Judging },
                  { path: "results", Component: Results },
                  { path: "settings", Component: EventSettings },
                ],
              },
            ],
          },
          {
            Component: () => <RequireRole roles={WORKSPACE_ADMIN_ROLES} />,
            children: [
              {
                path: "company-settings",
                Component: CompanySettings,
                handle: { crumb: "Company settings" },
              },
              {
                path: "organizer-access",
                Component: OrganizerAccess,
                handle: { crumb: "Organizer access" },
              },
            ],
          },
          {
            Component: () => <RequireRole roles={JUDGE_ROLES} />,
            children: [
              { path: "assignments", Component: Assignments, handle: { crumb: "My assignments" } },
              {
                path: "assignments/:assignmentId",
                Component: ScoreSubmission,
                handle: { crumb: "My assignments / Score" },
              },
            ],
          },
        ],
      },
      {
        Component: ParticipantLayout,
        children: [
          { path: "participant", Component: ParticipantHome },
          { path: "join", Component: ParticipantJoin },
          { path: "participant/sign-in", Component: ParticipantSignIn },
          { path: "participant/invite/:inviteId", Component: ParticipantInvite },
          {
            Component: RequireParticipant,
            children: [
              { path: "participant/hackathons", Component: ParticipantSwitcher },
              { path: "participant/profile", Component: ParticipantProfilePage },
              { path: "participant/notifications", Component: ParticipantNotifications },
              { path: "participant/events/:eventId/apply", Component: ParticipantApply },
              { path: "participant/events/:eventId", Component: ParticipantEvent },
              { path: "participant/events/:eventId/team", Component: ParticipantTeam },
              { path: "participant/events/:eventId/submission", Component: ParticipantSubmission },
              { path: "participant/events/:eventId/results", Component: ParticipantResults },
              {
                path: "participant/events/:eventId/documentation",
                Component: ParticipantDocumentation,
              },
              { path: "participant/events/:eventId/api", Component: ParticipantApiAccess },
            ],
          },
        ],
      },
      { path: "*", Component: NotFound },
    ],
  },
])

const root = document.getElementById("root")

if (!root) {
  throw new Error("Root element not found")
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            fontSize: TOAST_FONT_SIZE,
            background: "var(--surface)",
            color: "var(--text-heading)",
          },
        }}
      />
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
