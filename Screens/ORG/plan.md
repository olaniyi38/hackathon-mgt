# Plan: Organizer dashboard from Screens/ORG

Source of truth: `Screens/ORG` (see `Screens/ORG/report.md`). Only the Dashboard is new; every other ORG screen already matches the app (the sidebar is already Dashboard + Events for `organizer`). The admin dashboard must stay pixel-identical.

# Steps

1. **Pure organizer-dashboard logic with tests**
   - **Files:**
     - create `app/features/events/organizerDashboard.ts`;
     - create `app/features/events/organizerDashboard.test.ts`.
   - **Symbols (all new, in `organizerDashboard.ts`):**
     - types: `OrganizerAttentionKind`, `OrganizerAttentionItem`, `OrganizerDashboard`, `OrganizerDashboardInput`;
     - functions: `buildOrganizerDashboard`, `formatDaysLeft`;
     - constants: `YOUR_EVENTS_LIMIT = 5`, `SUBMISSIONS_ATTENTION_WINDOW_DAYS` (re-export `ATTENTION_DEADLINE_WINDOW_DAYS` from `./attention`; do not duplicate the 7).
   - **Changes:**
     - `OrganizerDashboardInput` holds `events: HackathonEvent[]`, `applications: Application[]`, `teams: Team[]`, `submissions: Submission[]`, `assignments: JudgeAssignment[]` and `now: Date`.
     - `buildOrganizerDashboard(input)` returns `OrganizerDashboard`:
       - `stats`:
         - `events`: number;
         - `applicantsWaiting`: number;
         - `teamsIncomplete`: number;
         - `submissionsDueDays`: number | null.
       - `attention: OrganizerAttentionItem[]`;
       - `yourEvents: HackathonEvent[]`.
     - Each `OrganizerAttentionItem` holds:
       - `kind`: an `OrganizerAttentionKind` union of `"applications" | "teams" | "submissions" | "unassigned"`;
       - `text`, `actionLabel`, and `to` (an absolute path).
     - Definitions (use `getEventStatus` from `./status`):
       - **open events** = events whose status is not `"completed"`;
       - **live events** = open events whose status is not `"draft"`.
     - `stats.events` is the open events count.
     - `applicantsWaiting` is the number of applications with status `"pending"` in live events.
     - `teamsIncomplete` is the number of teams in live events where `getTeamStatus(team, event, submissionForTeam, now) === "incomplete"`. Find `submissionForTeam` with `submissions.find(s => s.teamId === team.id)`, exactly as in `getAttentionItems` in `./attention.ts`.
     - Unassigned count: submissions in live events where `getSubmissionStatus(submission, event)` is `"submitted"` or `"late"` and no assignment has that `submissionId`.
     - `submissionsDueDays` comes from the live events with a `deadlines.submissions` date whose `getDeadlineInstant(date)` is still in the future. Take the one with the earliest deadline (the "nearest event") and compute `differenceInCalendarDays(parseIsoDate(date), now)`, floored at 0. It is `null` when there is none.
     - Busiest event for a kind = the live event contributing the highest count. Break ties by the event's order in `events`.
     - `attention` items, in this order. An item is included only when its count is above 0, or, for submissions, when `submissionsDueDays` is not null and is at most `SUBMISSIONS_ATTENTION_WINDOW_DAYS`:
       1. **applications:** text "1 application waiting for review" / "N applications waiting for review"; label "Review applicants"; `to` `/events/{busiestId}/applicants?status=pending`.
       2. **teams:** text "1 team has missing members" / "N teams have missing members"; label "View teams"; `to` `/events/{busiestId}/teams?status=incomplete`.
       3. **submissions:** text `Submissions close ${formatDaysLeft(days)}`, where `formatDaysLeft` returns "today" for 0, "in 1 day" or "in N days"; label "View submissions"; `to` `/events/{nearestId}/submissions`.
       4. **unassigned:** text "1 submission not yet assigned to judges" / "N submissions not yet assigned to judges"; label "Assign judges"; `to` `/events/{busiestId}/judging`.
     - `yourEvents` = open events sorted by `startDate` descending, with nulls last, then by `updatedAt` descending, truncated to `YOUR_EVENTS_LIMIT`.
     - Hoist every display string into named constants. Add JSDoc with `@param` and `@return` to each function.
   - **Tests** in `organizerDashboard.test.ts`, using small hand-built fixtures (copy the fixture style of `app/features/events/attention.test.ts`). Name each case and assert:
     - "counts open events and excludes completed ones";
     - "sums pending applications across live events only (drafts excluded)";
     - "counts incomplete teams";
     - "picks the nearest future submissions deadline and returns null when none";
     - "orders attention items applications, teams, submissions, unassigned and hides zero counts";
     - "links each item to the busiest event";
     - "counts submitted submissions without assignments as unassigned";
     - "limits and orders yourEvents";
     - "formatDaysLeft words 0, 1 and N".
   - **Expected outcome:** pure logic that the dashboard view uses directly.
   - **Validation:** `npm test -- app/features/events/organizerDashboard.test.ts` passes.
   - **Depends on:** None.

2. **Service, query key, hook, invalidation**
   - **Files:**
     - modify `app/services/dashboard/index.ts`;
     - modify `app/services/queryKeys.ts`;
     - modify `app/hooks/useDashboard.ts`;
     - modify `app/hooks/useApplications.ts`, `app/hooks/useEvents.ts`, `app/hooks/usePeople.ts`, `app/hooks/useTeams.ts` and `app/hooks/useJudging.ts`.
   - **Symbols:**
     - new `getOrganizerDashboard` in the service;
     - `queryKeys.dashboard` gains `all: ["dashboard"]` and `organizer: ["dashboard", "organizer"]`;
     - new `useOrganizerDashboardQuery`;
     - `useInvalidateTeams` and `useInvalidateJudging`.
   - **Changes:**
     - `getOrganizerDashboard(): Promise<OrganizerDashboard>` wraps `simulateRequest`. It reads `events`, `applications`, `teams`, `submissions` and `assignments` from `readStore()`, and calls `buildOrganizerDashboard` with `now: new Date()`.
     - `useOrganizerDashboardQuery` mirrors `useDashboardQuery`, using `queryKeys.dashboard.organizer`.
     - Every existing `invalidateQueries({ queryKey: queryKeys.dashboard.summary })` call changes to `queryKeys.dashboard.all`, so both dashboards refresh (prefix match).
     - `useInvalidateTeams` and `useInvalidateJudging` each also invalidate `queryKeys.dashboard.all`.
   - **Expected outcome:** the organizer data is fetched through TanStack Query and refreshes after approving applicants, team edits and judge assignment.
   - **Validation:** `npm run typecheck`.
   - **Depends on:** 1.

3. **Split the dashboard page by role; restore the admin components**
   - **Files:**
     - modify `app/routes/organizer/Dashboard/index.tsx`;
     - create `app/routes/organizer/Dashboard/views/AdminDashboard.tsx`;
     - create `app/routes/organizer/Dashboard/views/OrganizerDashboard.tsx`;
     - modify `app/routes/organizer/Dashboard/components/QuickActions/index.tsx`;
     - modify `app/routes/organizer/Dashboard/components/PeopleCard/index.tsx`.
   - **Symbols:** `Dashboard`, new `AdminDashboard` and `OrganizerDashboard`, `QuickActionsProps`, and the `PeopleCard` props.
   - **Changes:**
     - `Dashboard` reads `useSession()` and renders `<AdminDashboard />` when `canManageWorkspace(session.role)` is true, otherwise `<OrganizerDashboard />`.
     - `AdminDashboard` is the current page body moved verbatim, including the create button, skeleton, error, `InviteDialog` and the subtitle "Here's what's happening across your company."
     - Remove the `canManageWorkspace` props added to `QuickActions` and `PeopleCard` last time. Their admin-only content always renders again, because only admins see them now.
     - Both views import `../styles.module.css` for page-level classes (`page`, `create`, `stats`, skeletons).
     - Hoist the shared first-name fallback logic into a small exported helper, `getFirstName(name: string | undefined): string`, in `app/routes/organizer/Dashboard/greeting.ts`, with JSDoc. Both views use it.
   - **Expected outcome:** the admin dashboard is unchanged, and the organizer route renders the new view.
   - **Validation:** `npm run typecheck`; the admin overlay in step 6 stays about 3.0.
   - **Depends on:** 2.

4. **Organizer dashboard view and its cards**
   - **Files:**
     - create `app/routes/organizer/Dashboard/components/OrganizerAttentionCard/index.tsx` and `styles.module.css`;
     - modify `app/routes/organizer/Dashboard/components/RecentEvents/index.tsx` and `styles.module.css`;
     - fill in `app/routes/organizer/Dashboard/views/OrganizerDashboard.tsx`;
     - modify `app/routes/organizer/Dashboard/styles.module.css` only if a page-level class is needed.
   - **Symbols:** `OrganizerAttentionCard`, the `RecentEvents` props (new `title`, `subtitle`, `density`), `OrganizerDashboard`.
   - **Changes:**
     - **`OrganizerDashboard`:**
       - `PageHeader` with the title `Welcome back, ${firstName}`, the subtitle "Here's what needs your attention." and the same Create event button as admin (`useCreateEvent`).
       - Then a 4-column stats grid of `StatCard`s:
         - "Events" with `Calendar`;
         - "Applicants waiting" with `Users`;
         - "Teams incomplete" with `TriangleAlert` from lucide;
         - "Submissions due" with `Clock`, whose value comes from a local named helper `formatSubmissionsDue(days: number | null): string` that returns "None" for null, "Today" for 0, "1 day", or "N days". Put this helper in `organizerDashboard.ts` beside `formatDaysLeft`, with a test case "formatSubmissionsDue words null, 0, 1 and N".
       - Then the full-width `OrganizerAttentionCard`, then `RecentEvents` with `title="Your events"`, `subtitle="The events you manage."`, `density="comfortable"` and `events={dashboard.yourEvents}`.
       - Loading: the same skeleton pattern as admin, but one full-width card skeleton instead of the two-column row. Error: `QueryError` with "We couldn't load the dashboard."
     - **`OrganizerAttentionCard`** (props `items: OrganizerAttentionItem[]`):
       - title "Needs your attention", subtitle "A few useful next steps, in one place.";
       - a list of rows, each with the text on the left and an `OutlineLinkButton` (`to=item.to`) with `actionLabel` on the right;
       - when there are no items, show "You're all caught up."
       - Measurements from ORG at 1440: the card spans the full content width with 24px padding. The title is 20px semibold navy and the subtitle 16px muted. Rows are about 77px tall with 1px `var(--border-subtle)` dividers between them, row text is 16px, and buttons are 44px tall, right-aligned.
       - Mobile below 640px: the button drops under the text and stretches full width.
       - Colours only through `var(--…)`.
     - **`RecentEvents`:** add required `title: string` and `subtitle: string` props. The admin call site passes "Recent events" and "Pick up where your company left off." Add `density?: "compact" | "comfortable"` (default `"compact"`, the current look). `comfortable` applies one CSS module modifier class matching ORG:
       - the table header row is 44px tall with a tinted background (`var(--page-bg)` or the existing table-header token) and 16px medium text;
       - body rows are about 77px;
       - the event name is a 16px semibold blue link;
       - the "View all events" button is 44px tall.
       - Do not change compact styles.
   - **Expected outcome:** as Organizer, `/dashboard` matches `Screens/ORG/DASHBOARD ORGANIZER.png`.
   - **Validation:** step 6.
   - **Depends on:** 3.

5. **Docs**
   - **Files:** modify `Screens/implementation-plan.md`.
   - **Symbols:** "Global decisions → Roles"; the Status table; the Issue resolutions section.
   - **Changes:**
     - Roles bullet: `Screens/ORG` is the Organizer source of truth, and `Screens/Organizer` is obsolete (a copy of Admin).
     - Add a Status row "ORG (Organizer)" with all columns ✅ and the commit "see git log".
     - Add an "### ORG" issue table copying the resolutions in `Screens/ORG/report.md` section 4.
   - **Expected outcome:** the tracker reflects the new folder.
   - **Validation:** read the file.
   - **Depends on:** 4.

6. **Validate**
   - **Files:** none.
   - **Changes:** with the dev server on port 5173, run and inspect each blend/side PNG:
     - `python3 scripts/compare-design.py "Screens/ORG/DASHBOARD ORGANIZER.png" http://localhost:5173/dashboard org-dashboard --role organizer`
     - `python3 scripts/compare-design.py "Screens/ORG/EVENTS.png" http://localhost:5173/events org-events --role organizer`
     - `python3 scripts/compare-design.py "Screens/Admin/DASHBOARD ORGANIZER.png" http://localhost:5173/dashboard admin-dashboard --role admin` (must stay about 3.0)

     Tune `OrganizerAttentionCard` and `RecentEvents` comfortable styles until the org-dashboard blend aligns: card edges, row heights and button positions. Remaining differences should only be data: names, counts, which rows show.

     Check 375px and 800px with `--width 375` and `--width 800` on the organizer dashboard. Nothing may overflow, and the stats go to 2 columns below 1024px (existing `.stats` rule).

     Flow: as Organizer, click each attention button and confirm it opens the right event tab. Approve one pending applicant in that event, return to `/dashboard`, and confirm "Applicants waiting" dropped by one.

   - **Expected outcome:** the org-dashboard mean diff is at most 8, the admin dashboard about 3.0, and the flows work.
   - **Validation:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `npm run format` all succeed.
   - **Depends on:** 1–5.

# Assumptions

- No event ownership exists (`HackathonEvent` in `app/features/events/types.ts` and `StoreState` have no owner field), so "Your events" means all open events. This is recorded in `Screens/ORG/report.md`.
- `getTeamStatus`, `getSubmissionStatus`, `getEventStatus`, `getDeadlineInstant` and `parseIsoDate` are the existing helpers used in `app/features/events/attention.ts` and `app/features/teams/status.ts`. Reusing them keeps the dashboard consistent with the workspace Overview.
- `StatCard` already accepts `value: number | string`.
- `OutlineLinkButton` accepts `to`; its size defaults match the 44px ORG buttons. If it doesn't, use its existing `size="large"` variant only where measurements require it.
- Changing the dashboard invalidation to the `["dashboard"]` prefix also refreshes the admin summary, as before.

# Stop-and-ask conditions

- **The admin dashboard overlay rises above 3.5** after step 3 or 4.
  - **Why stop:** the admin view must stay pixel-identical.
  - **Ask:** "The admin dashboard regressed to X because of Y. Should I restore the previous layout?"
- **Seeded data yields no live events**, so the organizer attention list is empty and can't be compared.
  - **Why stop:** the flow can't be validated.
  - **Ask:** "The seed has no live events for the organizer dashboard. Should I adjust the seed?"

# Definition of done

- [ ] `organizerDashboard.ts` and its tests exist; every named case passes.
- [ ] `getOrganizerDashboard`, `queryKeys.dashboard.all` and `.organizer`, and `useOrganizerDashboardQuery` are added; invalidations use the prefix.
- [ ] Dashboard splits by `canManageWorkspace`; the admin view is unchanged (overlay about 3.0) and `QuickActions`/`PeopleCard` lost the temporary props.
- [ ] The organizer dashboard shows the 4 ORG stats, the aggregate attention card, and "Your events" with "View all events"; there's no People card or Quick actions.
- [ ] The ORG dashboard overlay is at most 8; 375px and 800px don't overflow; attention links and the approve flow work.
- [ ] The tracker is updated; typecheck, lint, tests and build pass; no new dependencies; no unrelated edits.
