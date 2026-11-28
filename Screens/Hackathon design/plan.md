# Hackathon design (event workspace) implementation plan

Source designs: `Screens/Hackathon design/*.png` (1440px wide). Analysis: `Screens/Hackathon design/report.md`. Tracker: `Screens/implementation-plan.md`.

This builds on the completed Admin group. Read `AGENTS.md` and follow it:

- CSS modules, with colours only through `var(--…)`.
- JSDoc on non-component functions.
- Promise chains.
- `useFormFields`.
- Named constants instead of magic strings.

Reuse what Admin built instead of recreating it:

- design tokens in `app/app.css`;
- `AppLayout` and its breadcrumb;
- `PageHeader`, `StatusPill`, `EmptyState`, `QueryError`, `DatePicker`, `ConfirmDialog`, `OutlineLinkButton`, `InitialsAvatar`;
- the shadcn ui components;
- the mock store (`app/services/mockStore`), `simulateRequest` and `queryKeys`;
- the event types and logic in `app/features/events`;
- `EventPreviewCard`.

## Ground rules

These are the same as Admin:

- **Pixel-perfect at 1440px** against each PNG. Calibrate with the Read tool.
- **Below 1024px:** the sidebar is in a sheet.
- **Below 640px (mobile):**
  - 16px padding, with smaller type (titles 22px, card titles 17px);
  - tables become cards showing key fields;
  - right-side panels become full screen;
  - dialogs are full width minus 32px.
- **Standard states:** loading, empty and error states, inline validation, and toasts on every mutation.
- **Not to be built:** "NOTE …" banners and the "PREVIEW Live/Loading/Empty/Error" switch.
- **Role:** the PNGs' "Administrator" is the Organizer.
- **Placeholder data:** PNG values are placeholders. Implement the logic.

## Design-issue resolutions (decided)

| Issue                                                       | Resolution                                                                                                                                                                                                                                                  |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The workspace sidebar has no Dashboard item                 | Use the standard Organizer navigation; Events stays active.                                                                                                                                                                                                 |
| The breadcrumb is a single crumb                            | "Identiko > Events / {event name}" using the real event name.                                                                                                                                                                                               |
| Badge vs "Current stage" disagree                           | One derived **phase** (`getEventPhase`) drives both.                                                                                                                                                                                                        |
| Deadlines have no time                                      | Every deadline closes at 17:00 UTC on its date (`DEADLINE_HOUR_UTC = 17`). Times are shown with "UTC".                                                                                                                                                      |
| The countdown format is ambiguous                           | `DD : HH : MM` (days, hours, minutes), with an `aria-label` such as "3 days 8 hours 24 minutes left".                                                                                                                                                       |
| A decided applicant is still offered Approve and Reject     | The panel footer shows the decision and a "Change decision" button; every decision adds a history entry.                                                                                                                                                    |
| A pending applicant owns teams                              | Only **approved** applicants can be on a team. The seed follows this rule.                                                                                                                                                                                  |
| Pending invites counted in the member total                 | The member count includes **joined** members only. Pending invites are listed but don't count.                                                                                                                                                              |
| "Needs attention" has no rule                               | `getTeamStatus` (step 2) defines Complete, Incomplete and Needs attention, and `getTeamAttentionReason` explains which.                                                                                                                                     |
| Two vocabularies for one submission                         | One `SubmissionStatus` (Not started, Draft, Submitted, Late) in both Teams and Submissions. Requirement completeness is separate (n / m).                                                                                                                   |
| "Manage team" is disabled ("Admin actions to be confirmed") | Enabled. It opens a Manage team dialog: add an approved participant who has no team, remove a member, or transfer ownership.                                                                                                                                |
| Release scores is disabled with no reason                   | It is an event-level action, available on the submission detail and the Results tab. It is enabled when every Submitted or Late submission has at least one judge and all assigned judges have submitted scores. When disabled, a helper line explains why. |
| Assign judges dialog                                        | Inferred: assign the event's judges per submission.                                                                                                                                                                                                         |
| Judging, Results and Settings tabs                          | Inferred (steps 13–15).                                                                                                                                                                                                                                     |
| "View event page"                                           | Opens a `Dialog` with `EventPreviewCard` (published variant), because the public page isn't in scope.                                                                                                                                                       |
| Draft events                                                | `/events/:id` redirects drafts to `/events/:id/setup/{lastStep}`.                                                                                                                                                                                           |

## Lessons from the Admin run (mandatory)

- **Pixel check every screen** with `python3 scripts/compare-design.py "<design.png>" <url> <name>` while the dev server runs on http://localhost:5173. It writes `.design-compare/<name>-blend.png`, a 50/50 overlay of the design and the app. Open it with Read. Iterate until the layout is aligned (nothing doubled), apart from data differences and the NOTE/PREVIEW controls we omit. Report the mean diff for each screen.
- Seeded IDs are deterministic, so use real URLs (for example `/events/event-finance-sprint/applicants`).
- **Table column widths must be percentages** of the 1440 layout, not pixels, and action links need `white-space: nowrap`. Check every table page at 800px wide as well as 1440 and 375.
- Don't run `npm run format` on the whole repo; run `npx prettier --write app`.

# Steps

1. **Extend domain types**
   - **Files:** create:
     - `app/features/applications/types.ts`
     - `app/features/teams/types.ts`
     - `app/features/submissions/types.ts`
     - `app/features/judging/types.ts`

     Also modify `app/services/mockStore/types.ts`.

   - **Symbols and changes:**
     - **Applications:**
       - `ApplicationStatus` = `"pending" | "approved" | "rejected"`.
       - `EligibilityConfirmation` {ruleId, label, confirmed}.
       - `ApplicationAnswer` {questionId, question, answer}.
       - `DecisionEntry` {id, action: `"submitted" | "approved" | "rejected"`, at, actorName, reason (string or `null`)}.
       - `Application` {id, eventId, name, email, appliedAt, status, answers, eligibility (`EligibilityConfirmation[]`), teamId (string or `null`), history}.
       - `ELIGIBILITY_LABELS`: meets → "Meets", needs_review → "Needs review".
     - **Teams:**
       - `TeamMemberRole` = `"owner" | "member"`.
       - `TeamMemberStatus` = `"joined" | "invited"`.
       - `TeamMember` {applicationId, role, status}.
       - `Team` {id, eventId, name, members}.
       - `TeamStatus` = `"complete" | "incomplete" | "needs_attention"`.
     - **Submissions:**
       - `SubmissionStatus` = `"not_started" | "draft" | "submitted" | "late"`.
       - `Submission` {id, eventId, teamId, projectName, trackId, description, links: {demo, repository, video, extraFile} (each string or `null`), customFields (`Record<requirementId, string>`), submittedAt (ISO or `null`), updatedAt}.
     - **Judging:**
       - `JudgeAssignment` {id, eventId, submissionId, judgeId}.
       - `ScoreStatus` = `"draft" | "submitted"`.
       - `Score` {id, assignmentId, criterionScores (`Record<criterionId, number>`), comment, status, updatedAt}.
     - **Store and event changes:**
       - Replace `ApplicationRecord` with `Application` in `StoreState`.
       - Add `teams`, `submissions`, `assignments` and `scores` to `StoreState`.
       - Add `scoresReleasedAt` (ISO or `null`) to `HackathonEvent` in `app/features/events/types.ts`.
       - Bump `STORE_VERSION` to 2, so existing stores reseed.
   - **Expected outcome:** the types compile, and Admin code that used `ApplicationRecord` now uses `Application` (the dashboard attention count only needs `status` and `eventId`).
   - **Validation:** `npm run typecheck` passes.
   - **Depends on:** None.

2. **Pure workspace logic with tests**
   - **Files:** create:
     - `app/features/events/phase.ts` and `phase.test.ts`
     - `app/features/events/deadlines.ts` and `deadlines.test.ts`
     - `app/features/applications/eligibility.ts` and `eligibility.test.ts`
     - `app/features/teams/status.ts` and `status.test.ts`
     - `app/features/submissions/status.ts` and `status.test.ts`
     - `app/features/judging/scoring.ts` and `scoring.test.ts`
     - `app/features/events/attention.ts` and `attention.test.ts`
   - **Symbols and changes:**
     - **`deadlines.ts`:**
       - `DEADLINE_HOUR_UTC = 17`;
       - `getDeadlineInstant(isoDate)` returns a `Date` at 17:00 UTC on that date;
       - `formatDeadline(isoDate)` → "Oct 12, 2025 at 5:00 PM UTC";
       - `formatDeadlineShort(isoDate)` → "Oct 12 at 5:00 PM UTC";
       - `getCountdownParts(target, now)` returns {days, hours, minutes, isPast};
       - `formatCountdown(parts)` → "03 : 08 : 24".
     - **`phase.ts`:**
       - `EventPhase` = `"draft" | "applications_open" | "submissions_open" | "judging" | "results_pending" | "results_announced"`.
       - `getEventPhase(event, now)`:

         | Condition                           | Phase             |
         | ----------------------------------- | ----------------- |
         | not published                       | draft             |
         | now ≤ applications deadline instant | applications_open |
         | now ≤ submissions deadline instant  | submissions_open  |
         | now ≤ judging deadline instant      | judging           |
         | `scoresReleasedAt` is null          | results_pending   |
         | otherwise                           | results_announced |

       - `EVENT_PHASE_LABELS`: Draft, Applications open, Submissions open, Judging, Results pending, Results announced.
       - `getCurrentMilestone(event, now)` returns {label, closesAt} for the "Current stage" card. Labels are "Applications open", "Submissions open", "Judging", "Results pending" and "Results announced"; `closesAt` is the matching deadline, or `null` once results are announced.
       - `TIMELINE_MILESTONES`: "Applications close" (applications), "Submissions due" (submissions), "Judging ends" (judging), "Results announced" (results).
     - **`eligibility.ts`:** `getEligibility(application)` returns `"meets"` when every confirmation is true, otherwise `"needs_review"`.
     - **`teams/status.ts`:**
       - `getJoinedCount(team)`;
       - `getTeamStatus(team, event, submission, now)`:
         - joined count below `minTeamSize` → incomplete;
         - the submission is late, or the submissions deadline has passed and requirements aren't all met → needs_attention;
         - otherwise → complete;
       - `getTeamAttentionReason(…)` returns "Team has {n} member(s); the event minimum is {min}.", "Submission was late.", "Submission is missing {k} required item(s).", or `null`;
       - `TEAM_STATUS_LABELS`.
     - **`submissions/status.ts`:**
       - `getSubmissionStatus(submission, event)`:
         - no submission, or no description and no links → not_started;
         - `submittedAt` is null → draft;
         - `submittedAt` after the submissions deadline instant → late;
         - otherwise → submitted;
       - `getRequirementResults(submission, event)` returns [{requirementId, label, met}] for the event's enabled requirements. The mapping:

         | Requirement         | Met when                        |
         | ------------------- | ------------------------------- |
         | Project description | description is non-empty        |
         | Demo link           | `links.demo` is set             |
         | Repository link     | `links.repository` is set       |
         | Video link          | `links.video` is set            |
         | Extra file          | `links.extraFile` is set        |
         | custom              | `customFields[id]` is non-empty |

         Match presets by label.

       - `SUBMISSION_STATUS_LABELS`.
     - **`scoring.ts`:**
       - `getWeightedScore(criteria, criterionScores)` is Σ (score ÷ maxScore × weight), rounded to 1 decimal (0–100). It returns `null` if any criterion is missing.
       - `getSubmissionResult(submission, assignments, scores, criteria)` returns {average (`number | null`, the mean weighted score of submitted scores), scoredCount, assignedCount}.
       - `getReleaseBlockReason(event, submissions, assignments, scores)` returns `null` when release is allowed, otherwise one of:
         - "Scores already released.";
         - "No submissions to release yet.";
         - "{n} submission(s) have no judges assigned.";
         - "{n} judge score(s) still outstanding.";
       - `rankResults(rows)` sorts by average (descending, nulls last), then by project name.
     - **`attention.ts`:** `getAttentionItems(event, applications, teams, submissions, now)` returns an ordered list of {id, text, actionLabel, to}:
       - pending applications > 0 → "{n} applications waiting for review", "Review now", `applicants?status=pending`;
       - the next future deadline within 7 days → "{Milestone} deadline in {n} days" ("in 1 day" / "today"), "View submissions" for the submissions deadline and "View judging" for the judging deadline;
       - teams with status incomplete > 0 → "{n} teams have missing members", "View teams", `teams?status=incomplete`.
   - **Expected outcome:** all rules are pure and tested.
   - **Validation:** `npm test`. Cases:
     - **phase:** one per phase, at deadline boundaries (16:59 vs 17:01 UTC).
     - **countdown:** 3d 8h 24m formats as "03 : 08 : 24"; a past target gives `isPast`.
     - **eligibility:** all confirmed → meets; one false → needs_review.
     - **team status:** below minimum → incomplete; late → needs_attention; otherwise complete; the reason strings.
     - **submission status:** all 4 statuses.
     - **scoring:** 8/10 at 40%, 7/10 at 35% and 9/10 at 25% gives 79.0; a missing criterion gives `null`; each release-blocking reason.
     - **attention:** the three item types, and an empty result.
   - **Depends on:** 1.

3. **Seed data for the workspace**
   - **Files:** modify `app/services/mockStore/seed.ts`.
   - **Symbols:** `createSeedState(now)`.
   - **Changes:** keep Admin's company, members and four events. All dates are relative to `now`, at whole days. Seed realistic names (applicants are `name@example.com`).
     - **"Future of Finance Sprint"** (the main workspace example, in the submissions phase):
       - deadlines: applications now−2d, submissions now+3d, judging now+10d, results now+14d; start now−5d, end now+25d;
       - judges: Maya Thompson and Sam Okafor;
       - **24 applications:**
         - 10 pending: 6 meet, 4 need review;
         - 11 approved;
         - 3 rejected, each with a reason in its history;
         - every decided application's history has a submitted entry and a decision entry by "Alex Morgan";
         - answers to the event's two questions.
       - **4 teams, made of approved applicants only:**

         | Team           | Members              | Notes             |
         | -------------- | -------------------- | ----------------- |
         | Signal Studio  | 3 joined + 1 invited |                   |
         | CareCraft      | 2 joined             |                   |
         | Support Sprint | 1 joined             | below the minimum |
         | Agent Ally     | 4 joined             |                   |

       - **Submissions:**

         | Team           | Project        | Track             | State                                  |
         | -------------- | -------------- | ----------------- | -------------------------------------- |
         | Signal Studio  | "Relay"        | Agent assistance  | submitted now−1d, all requirements met |
         | CareCraft      | "Care Compass" | Customer insights | draft, demo link missing               |
         | Support Sprint | —              | —                 | no submission record (not started)     |
         | Agent Ally     | "Answer Flow"  | Customer insights | draft, repository link missing         |

         The submissions deadline is still in the future here, so a Late submission can't exist in this event. Late and needs_attention are covered by unit tests and by the completed event below.

       - **Assignments:** Maya and Sam assigned to Relay.
       - **Scores:** Maya has a submitted score for Relay (8/7/9); Sam has a draft score.
     - **"Climate Data Challenge"** (applications open): 12 pending applications; no teams or submissions.
     - **"Internal Automation Jam"** (completed):
       - 2 teams, each with a submission. One submission's `submittedAt` is 14 minutes after the submissions deadline instant, so it shows as Late and its team as Needs attention;
       - both submissions assigned to Maya and Sam, with all scores submitted;
       - `scoresReleasedAt` set.
   - **Expected outcome:** every workspace state is reachable from the seed.
   - **Validation:** after "Reset demo data", the Future of Finance Sprint workspace shows the four teams with statuses Complete, Complete, Incomplete and Complete, and the Overview shows the three attention items.
   - **Depends on:** 2.

4. **Workspace services and hooks**
   - **Files:** create:
     - `app/services/applications/index.ts`
     - `app/services/teams/index.ts`
     - `app/services/submissions/index.ts`
     - `app/services/judging/index.ts`
     - `app/hooks/useApplications.ts`
     - `app/hooks/useTeams.ts`
     - `app/hooks/useSubmissions.ts`
     - `app/hooks/useJudging.ts`

     Also modify `app/services/queryKeys.ts` and `app/services/events/index.ts`.

   - **Symbols:**
     - **Query keys:** `applications.list(eventId)`, `teams.list(eventId)`, `submissions.list(eventId)`, `judging.assignments(eventId)`, `judging.scores(eventId)`.
     - **Applications:**
       - `listApplications(eventId)`;
       - `decideApplications({ids, decision: "approved" | "rejected", reason})`:
         - sets the status;
         - appends a `DecisionEntry` with `actorName` = the current user's name;
         - rejecting an applicant who is on a team removes them from it. A team left with no joined members is deleted, along with its submission.
     - **Teams:**
       - `listTeams(eventId)`;
       - `addTeamMember(teamId, applicationId)`: rejects when the applicant isn't approved, is already on a team, or the team is at `maxTeamSize` joined members;
       - `removeTeamMember(teamId, applicationId)`: rejects when removing the owner while other members exist ("Transfer ownership first.");
       - `transferOwnership(teamId, applicationId)`.

       All three keep `application.teamId` in sync.

     - **Submissions:** `listSubmissions(eventId)`.
     - **Judging:**
       - `listAssignments(eventId)`;
       - `listScores(eventId)`;
       - `setSubmissionJudges(submissionId, judgeIds)`: replaces the submission's assignments and deletes scores for removed assignments;
       - `assignAllJudgesToUnassigned(eventId)`;
       - `releaseScores(eventId)`: rejects with the `getReleaseBlockReason` text when blocked; otherwise sets `scoresReleasedAt`.
     - **Events service:** add `updatePublishedEvent(id, patch)` (for Settings) and `deleteEvent(id)` (removes the event and all its related records).
     - **Hooks:** `useApplicationsQuery`, `useDecideApplications`, `useTeamsQuery`, `useAddTeamMember`, `useRemoveTeamMember`, `useTransferOwnership`, `useSubmissionsQuery`, `useAssignmentsQuery`, `useScoresQuery`, `useSetSubmissionJudges`, `useAssignAllJudges`, `useReleaseScores`, `useUpdatePublishedEvent`, `useDeleteEvent`.
   - **Changes:**
     - Promise chains with `simulateRequest`.
     - Mutations invalidate:
       - the affected event-scoped lists;
       - `events.detail(eventId)` and `dashboard.summary` where counts change.
   - **Expected outcome:** the workspace UI uses only hooks.
   - **Validation:** `npm run typecheck`.
   - **Depends on:** 3.

5. **Workspace shell: routes, header card and tabs**
   - **Files:** create:
     - `app/routes/organizer/EventWorkspace/index.tsx` and `styles.module.css`
     - `app/routes/organizer/EventWorkspace/components/EventHeaderCard/index.tsx` and `styles.module.css`
     - `app/routes/organizer/EventWorkspace/components/WorkspaceTabs/index.tsx` and `styles.module.css`
     - `app/routes/organizer/EventWorkspace/components/EventPageDialog/index.tsx`
     - `app/routes/organizer/EventWorkspace/tabs.ts`

     Also modify `app/main.tsx` and the breadcrumb in `app/layouts/AppLayout/components/Header/index.tsx`.

   - **Symbols:** `EventWorkspace`, `EventHeaderCard`, `WorkspaceTabs`, `EventPageDialog`, `WORKSPACE_TABS`, and an `EventCrumb` breadcrumb component.
   - **Changes:**
     - **Routes:** under the organizer group, a `events/:eventId` layout route renders `EventWorkspace`, with these children:

       | Path                        | Page             |
       | --------------------------- | ---------------- |
       | index                       | Overview         |
       | `applicants`                | Applicants       |
       | `teams`                     | Teams            |
       | `submissions`               | Submissions      |
       | `submissions/:submissionId` | SubmissionDetail |
       | `judging`                   | Judging          |
       | `results`                   | Results          |
       | `settings`                  | EventSettings    |

     - **Breadcrumb:**
       - extend the Admin breadcrumb so a route `handle.crumb` may be a React component that receives `{params}`;
       - `EventCrumb` renders "Events / {event.name}" using `useEventQuery`, or "Events / …" while loading.
     - **`EventWorkspace`:**
       - loads the event;
       - not found → `NotFound`; a draft → redirect to setup;
       - renders `EventHeaderCard`, `WorkspaceTabs`, then `<Outlet context={{event}} />`;
       - a typed `useWorkspaceEvent()` helper reads the outlet context.
     - **`EventHeaderCard`:** matches the top of `OVERVIEW.png`.
       - A white band spanning the content width (inset 10px from the page padding on both sides, as in the PNG), with 38px horizontal padding.
       - An "All events" link (`ChevronLeft`, 14px, blue) to `/events`.
       - The title (30px semibold navy) with a phase `StatusPill` (info tone, 14px medium, 28px tall).
       - A `Calendar` icon with the date range (16px muted).
       - Right: a "View event page" outline button (`ExternalLink` icon, 18px text, 46px tall) that opens `EventPageDialog`.
     - **`WorkspaceTabs`:**
       - `NavLink`s for the 7 tabs: 18px text, 34px gap, muted; the active tab is blue with a 3px blue underline;
       - the tab bar sits at the bottom of the header card;
       - "Submissions" stays active on the detail route;
       - below 1024px the bar scrolls horizontally with hidden scrollbars.
     - **Below 640px:**
       - the header card has 16px padding, with the title at 22px and the pill wrapping under it;
       - "View event page" becomes an icon-only button with `aria-label` "View event page".
   - **Expected outcome:** the shell matches the top 330px of every workspace PNG.
   - **Validation:** at 1440px, against `OVERVIEW.png` (y 0–330); every tab navigates; Events → Manage opens the workspace.
   - **Depends on:** 4.

6. **Overview tab**
   - **Files:** create `app/routes/organizer/EventWorkspace/Overview/index.tsx` and `styles.module.css`, plus `index.tsx` and `styles.module.css` in each of:
     - `app/routes/organizer/EventWorkspace/Overview/components/AttentionList/`
     - `app/routes/organizer/EventWorkspace/Overview/components/DeadlineTimeline/`
     - `app/routes/organizer/EventWorkspace/Overview/components/EventLinkCard/`
     - `app/routes/organizer/EventWorkspace/Overview/components/CurrentStageCard/`
   - **Symbols:** `Overview`, `AttentionList`, `DeadlineTimeline`, `EventLinkCard`, `CurrentStageCard`.
   - **Changes:** match `OVERVIEW.png`. Layout: a left column 658px wide and a right column 340px wide, with a 30px gap.
     - **`AttentionList`:**
       - a header band with a 36px `AlertTriangle` tile, "Needs your attention" (20px semibold), and "Work through these next steps to stay on track.";
       - rows 85px tall: a blue dot, the text (16px), and an `OutlineLinkButton` with an arrow;
       - empty: "You're all caught up." with a `CheckCircle` icon.
     - **`DeadlineTimeline`:**
       - "Key deadlines" with the subtitle "The event is currently in {phase label lowercased}.";
       - 4 milestones joined by a line;
       - past milestones have a light blue filled dot; the current one has a ringed blue dot with a blue label; future ones are grey;
       - each shows the label (16px medium) and the date "MMM d".
       - Below 640px it is vertical.
     - **`EventLinkCard`:** "Event page", "Share this link with participants.", a truncated URL row (`Link` icon, from `getPublicEventUrl`), and a full-width "Copy link" outline button with the toast "Link copied".
     - **`CurrentStageCard`:** the "CURRENT STAGE" label (13px uppercase muted), a 46px `Clock` tile, the milestone label (16px semibold), and "Closes {formatDeadlineShort}" (13px muted).
     - Below 1024px the right column stacks under the left one.
   - **Expected outcome:** the page matches `OVERVIEW.png`, with derived content.
   - **Validation:** at 1440px against the PNG; "Review now" opens Applicants filtered to Pending.
   - **Depends on:** 5.

7. **Applicants tab: list**
   - **Files:**
     - create `app/routes/organizer/EventWorkspace/Applicants/index.tsx` and `styles.module.css`;
     - create `app/routes/organizer/EventWorkspace/Applicants/components/ApplicantsTable/index.tsx` and `styles.module.css`;
     - create `app/routes/organizer/EventWorkspace/Applicants/components/BulkActionBar/index.tsx` and `styles.module.css`;
     - create `app/routes/organizer/EventWorkspace/Applicants/filtering.ts` and `filtering.test.ts`.
   - **Symbols:** `Applicants`, `ApplicantsTable`, `BulkActionBar`, `filterApplications(apps, {search, status})`, `paginate(items, page, pageSize)`, `APPLICANTS_PAGE_SIZE = 10`.
   - **Changes:** match `APPLICANTS.png`, without the PREVIEW control.
     - **Toolbar:**
       - a search input (344×48, "Search name or email") matching name or email case-insensitively;
       - a segmented control (All / Pending / Approved / Rejected) with a white container, the active segment on a `--blue-50` background with blue text, and 16px text;
       - search, status and page are stored in the URL (`?q=&status=&page=`).
     - **Table:** columns: checkbox | Applicant (name 16px, email 14px muted) | Applied ("MMM d, yyyy") | Eligibility (pill: meets→success, needs_review→warning) | Status (pill: pending→warning, approved→success, rejected→neutral) | Team (team name, or "No team") | `ChevronRight`.
       - Rows are 86px tall and open the applicant panel (`?applicant=id`).
       - The header checkbox selects the visible page.
     - **`BulkActionBar`:**
       - appears when rows are selected, replacing the toolbar row;
       - shows "{n} selected" with "Approve", "Reject" and "Clear";
       - Approve calls `useDecideApplications` with the toast "{n} applications approved";
       - Reject opens the reject dialog (step 8) in bulk mode.
     - **Footer:** "Showing {from}–{to} of {total} applicants", plus Previous / "Page n of m" / Next (disabled at the ends).
     - **Empty states:**
       - no applicants → "No applications yet", with "Share your event page to start receiving applications.";
       - no matches → "No applicants match your filters" with "Clear filters".
     - **Below 640px:** each applicant is a card (name, email, two pills, "Applied {date}", team); the checkbox is hidden and bulk selection is unavailable.
   - **Expected outcome:** the page matches the PNG, and filters, pagination and bulk actions work.
   - **Validation:**
     - At 1440px against `APPLICANTS.png`.
     - **`filtering.test.ts`:** a search on email matches; the status filter works; `paginate` on page 3 of 24 items with size 10 returns 4 items.
   - **Depends on:** 6.

8. **Applicant panel and decisions**
   - **Files:** create, each with `index.tsx` and `styles.module.css`:
     - `app/routes/organizer/EventWorkspace/Applicants/components/ApplicantSheet/`
     - `app/routes/organizer/EventWorkspace/Applicants/components/RejectDialog/`
   - **Symbols:** `ApplicantSheet`, `RejectDialog`, `REJECT_REASON_MAX = 500`.
   - **Changes:** match `APPLICANTS-1.png`, `APPLICANTS-2.png`, `APPLICANTS-3.png` and `REJECT APPLICANT.png`.
     - **`ApplicantSheet`:**
       - a right `Sheet`, 660px wide;
       - **header:** a 52px avatar, the name (24px semibold navy), the email (16px muted), a close X, and a bottom border;
       - **summary strip:** a 594×94 bordered box on `var(--page-bg)` with three columns:
         - Applied and the date;
         - Status and its pill;
         - Team, linking (blue) to `teams?team={id}`, or showing "No team" as plain blue text that does nothing;
       - **"Application answers":** each question (14px muted) above its answer (16px);
       - **"Eligibility checklist":** a green check circle for confirmed items and a red `X` circle for unconfirmed ones. When eligibility needs review, show a small warning line: "Not all requirements were confirmed. Review before approving.";
       - **"Decision history":** a vertical line with entries showing the action label ("Application submitted", "Approved", "Rejected"), "{date} · {actor}", and the reason in quotes under rejections;
       - **sticky footer (96px, top border):**
         - **pending:** "Choose a decision for this application." with Reject (outline) and Approve (navy, 52px tall);
         - **decided:** "Approved on {date}" or "Rejected on {date}", plus a "Change decision" outline button that offers only the opposite action (approved → opens `RejectDialog`; rejected → approves at once);
       - Approve shows the toast "{name} approved".
       - Below 640px the panel is full screen and the summary strip stacks into 3 rows.
     - **`RejectDialog`** `{open, applications (one or more), onDone}`:
       - 480px wide;
       - title "Reject application?", or "Reject {n} applications?" in bulk;
       - body "{name} will be marked as rejected. The applicant will be notified." (bulk: "{n} applicants will be marked as rejected and notified.");
       - "Reason (optional)": a textarea with placeholder "Add a short reason for the decision", a 500-character limit, and a live counter shown from 400 characters;
       - Cancel, and "Reject application(s)" in danger style;
       - on success: the toast "{name} rejected" or "{n} applications rejected".
   - **Expected outcome:** decisions change the list pills, history and dashboard counts.
   - **Validation:**
     - At 1440px against the three PNGs.
     - Approving a pending applicant moves them to Approved and removes the Overview attention count by 1.
     - Rejecting with a reason shows it in the history.
   - **Depends on:** 7.

9. **Teams tab**
   - **Files:** create `app/routes/organizer/EventWorkspace/Teams/index.tsx` and `styles.module.css`, plus `index.tsx` and `styles.module.css` in each of:
     - `app/routes/organizer/EventWorkspace/Teams/components/TeamsTable/`
     - `app/routes/organizer/EventWorkspace/Teams/components/TeamSheet/`
     - `app/routes/organizer/EventWorkspace/Teams/components/ManageTeamDialog/`
   - **Symbols:** `Teams`, `TeamsTable`, `TeamSheet`, `ManageTeamDialog`.
   - **Changes:** match `TEAMS.png`, `TEAMS-1.png` and `TEAMS-2.png`, without NOTE banners.
     - **Rules banner:** `var(--blue-50)` tint, an `Info` icon, "Event team rules", and "Minimum team size: {min} · Maximum team size: {max} · {Participant invitations enabled | disabled}". When teams are off: "Teams are turned off for this event." and no table.
     - **Status filter:** `?status=` filters the list (all, incomplete, needs_attention, complete). The overview's "View teams" sets `incomplete`, shown as a removable chip "Showing incomplete teams ×".
     - **`TeamsTable`:** columns Team | Members ("{joined} / {max}") | Team status (pill: complete→success, incomplete→neutral, needs_attention→warning) | Submission (pill: submitted→success, draft→warning, late→warning, not_started→neutral) | chevron. Rows are 70px tall and open `?team=id`.
     - **`TeamSheet`:**
       - a right `Sheet`, 580px wide;
       - the status pill, the name (28px semibold), "{joined} / {max} members";
       - when `getTeamAttentionReason` is non-null: a warning callout titled "Team needs attention" with the reason;
       - **"Members":** bordered rows with a 36px avatar, the name, "Team owner" or "Member", and a pill ("Joined" neutral, "Invitation pending" warning);
       - **"Submission":** a bordered row "Project submission" with the status pill, linking to `submissions/{id}` when a submission exists;
       - a full-width "Manage team" outline button that opens `ManageTeamDialog`.
     - **`ManageTeamDialog`:**
       - member rows, each with "Make owner" and "Remove" (Remove is disabled for the owner while others exist, with a tooltip);
       - an "Add participant" `Select` of approved applicants with no team, plus an "Add" button (disabled when the team is full, with the helper "Team is full ({max} members)");
       - every action shows a toast.
     - **Below 640px:** teams are cards; the panel is full screen.
   - **Expected outcome:** the page and panels match the PNGs, and team management works within the rules.
   - **Validation:**
     - At 1440px against the three PNGs.
     - Adding an approved participant to Support Sprint makes it 2/4 Complete, and the Overview's missing-members item disappears.
   - **Depends on:** 8.

10. **Submissions tab: list**
    - **Files:**
      - create `app/routes/organizer/EventWorkspace/Submissions/index.tsx` and `styles.module.css`;
      - create, each with `index.tsx` and `styles.module.css`:
        - `app/routes/organizer/EventWorkspace/Submissions/components/DeadlineBanner/`
        - `app/routes/organizer/EventWorkspace/Submissions/components/SubmissionsTable/`
    - **Symbols:** `Submissions`, `DeadlineBanner`, `SubmissionsTable`, `useNow(intervalMs)` (in `app/hooks/useNow.ts`).
    - **Changes:** match `SUBMISSIONS.png`.
      - **`DeadlineBanner`:**
        - `var(--navy-900)` background, 74px tall, 10px radius;
        - a `Clock` tile, then "Submission deadline in {n days}" (15px semibold white) and `formatDeadline` (12px, 70% white);
        - on the right, a countdown chip (`rgba(255,255,255,0.08)` background, 20px semibold tabular numbers), updated every 30 seconds through `useNow(30000)`;
        - after the deadline: "Submissions closed" and "Closed {formatDeadline}", with no chip.
      - **Filters:** two 170px `Select`s: "All statuses" (Not started / Draft / Submitted / Late) and "All tracks" (the event's tracks). Both are stored in the URL.
      - **`SubmissionsTable`:**
        - one row per team, so teams without a submission appear as Not started with project "Untitled project";
        - columns: Team / project (team name 14px semibold, project 12px muted) | Track (or "—") | Submitted ("MMM d, h:mm a", or "Not submitted") | Status pill | Requirements ("{met} / {total}") | chevron;
        - the row opens `submissions/{submissionId}`. Rows without a submission aren't clickable and have no chevron.
      - **Below 640px:** cards; the banner stacks with the chip below the text.
    - **Expected outcome:** the page matches the PNG.
    - **Validation:** at 1440px against `SUBMISSIONS.png`; filtering by Draft leaves only drafts.
    - **Depends on:** 9.

11. **Submission detail, Assign judges and Release scores**
    - **Files:**
      - create `app/routes/organizer/EventWorkspace/SubmissionDetail/index.tsx` and `styles.module.css`;
      - create, each with `index.tsx` and `styles.module.css`:
        - `app/components/AssignJudgesDialog/`
        - `app/components/ReleaseScoresButton/`
    - **Symbols:** `SubmissionDetail`, `AssignJudgesDialog`, `ReleaseScoresButton`.
    - **Changes:** match `SUBMISSIONS-1.png`.
      - A "Back to submissions" link.
      - **Main card (740px):**
        - the project name (20px semibold), "Submitted by {team}", and the status pill;
        - "Project description";
        - "Project links": up to 3 tiles in a row (224×74 bordered) with the label (blue, 14px semibold), an `ExternalLink` icon, and the host and path (12px muted), opening in a new tab. Only links that exist are shown; with none, show "No links provided".
        - **Inferred additions under the links:**
          - "Track: {track}" and "Submitted {formatDeadline-style timestamp}" in a muted meta row;
          - a "Judges" list: assigned judges with a "Scored" (success) or "Pending" (neutral) pill, and the average weighted score "{avg} / 100" once at least one score is submitted.
      - **Right column (327px):**
        - a "Requirements" card listing every requirement with "✓ Met" (green) or "✗ Missing" (red);
        - an "Assign judges" button (navy, full width, 38px) that opens `AssignJudgesDialog`;
        - `ReleaseScoresButton` (full width).
      - **`AssignJudgesDialog`** `{eventId, submissionId}`:
        - title "Assign judges", description "Choose who scores {project}.";
        - a checkbox row per event judge (avatar, name, Active or Invited pill), preselected from the current assignments;
        - Save calls `useSetSubmissionJudges`, with the toast "Judges updated";
        - when the event has no judges: "No judges on this event yet." with a link to the Settings tab.
      - **`ReleaseScoresButton`** `{eventId}`:
        - disabled (grey) with `getReleaseBlockReason` as 12px muted text below;
        - when enabled, it opens `ConfirmDialog` ("Release scores?", "Teams and judges will see final results. This can't be undone.", "Release scores"), then the toast "Scores released";
        - after release it shows "Scores released {date}" with a check.
      - Below 1024px the right column stacks under the main card.
    - **Expected outcome:** the page matches the PNG, assignments save, and release is gated.
    - **Validation:** at 1440px against `SUBMISSIONS-1.png`; Release is disabled with "1 judge score(s) still outstanding." in the seed (Sam's draft).
    - **Depends on:** 10.

12. **Shared workspace visuals for the inferred tabs**
    - **Files:** create `app/routes/organizer/EventWorkspace/components/WorkspaceCard/index.tsx` and `styles.module.css`.
    - **Symbols:** `WorkspaceCard` {title, description?, action?, children}.
    - **Changes:** the card style from `OVERVIEW.png`: white, `var(--border-subtle)`, 12px radius, 28px padding, title 20px semibold navy, description 16px muted. Steps 13–15 use only this card plus the existing tables and pills, so the inferred tabs look native.
    - **Expected outcome:** one card component for the inferred tabs.
    - **Validation:** `npm run typecheck`.
    - **Depends on:** 11.

13. **Judging tab (inferred)**
    - **Files:** create `app/routes/organizer/EventWorkspace/Judging/index.tsx` and `styles.module.css`.
    - **Symbols:** `Judging`.
    - **Changes:**
      - **Stat row:** 4 cards (style of the Admin dashboard `StatCard`): Submissions to judge (count of Submitted plus Late), Judges, Scores in "{submitted}/{assigned}", Judging ends (`formatDeadlineShort`).
      - **`WorkspaceCard` "Judging progress":**
        - a table: Team / project | Judges (overlapping 28px avatars, up to 3, then "+n") | Scores in "{scored}/{assigned}" | Average ("{avg}" or "—") | an "Assign" outline button that opens `AssignJudgesDialog`;
        - the card action is "Assign all judges to unassigned submissions", which calls `useAssignAllJudges` with the toast "Judges assigned to {n} submissions".
      - **`WorkspaceCard` "Criteria":** read-only rows of name, description, "max {maxScore}" and "{weight}%".
      - Empty state when there are no Submitted or Late submissions: "Nothing to judge yet", with "Submissions appear here once teams submit."
      - Below 640px: rows become cards.
    - **Expected outcome:** organizers see judging progress and can assign judges in bulk.
    - **Validation:** in the seed, Relay shows "1/2" with average 79.0, and Assign all assigns both judges to the other submitted projects.
    - **Depends on:** 12.

14. **Results tab (inferred)**
    - **Files:** create `app/routes/organizer/EventWorkspace/Results/index.tsx` and `styles.module.css`.
    - **Symbols:** `Results`.
    - **Changes:**
      - **`WorkspaceCard` "Leaderboard":**
        - the action is `ReleaseScoresButton` (inline, auto width);
        - a table from `rankResults`: Rank | Team / project | Track | Average score ("{avg} / 100") | Judges scored ("{scored}/{assigned}");
        - the top 3 ranks get a medal-coloured rank circle using tokens `--rank-gold #f5b301`, `--rank-silver #9aa4b2` and `--rank-bronze #c27c3a`, added to `app/app.css`.
      - A track filter `Select` ("All tracks").
      - **Before release:** an info banner "Results are visible to organizers only until you release scores."
      - **After release:** a success banner "Scores released {date}. Teams can now see their results."
      - Empty state: "No scored submissions yet".
    - **Expected outcome:** a ranked leaderboard, with release gating.
    - **Validation:** for Internal Automation Jam (released) the leaderboard shows 2 ranked rows and the released banner.
    - **Depends on:** 13.

15. **Settings tab (inferred)**
    - **Files:** create `app/routes/organizer/EventWorkspace/Settings/index.tsx` and `styles.module.css`.
    - **Symbols:** `EventSettings`, `EDITABLE_AFTER_PUBLISH` (the field list constant).
    - **Changes:**
      - **"Event details" card:** name, description, end date, and the four Key deadlines (`DatePicker`s), with `validateDetails` rules.
        - The start date is read-only once the event has started.
        - A deadline whose instant has passed is read-only, with the helper "This deadline has passed."
        - Save and Discard buttons work as on Company settings; Save calls `useUpdatePublishedEvent` with the toast "Event updated".
      - **"Judges" card:** the step 4 `JudgePicker` from Admin, saving `judgeIds` with the toast "Judges updated". Removing a judge also removes their assignments; a `ConfirmDialog` warns about this when the judge has any.
      - **"Danger zone" card** (`--danger-50` border): "Delete event", with a `ConfirmDialog` ("Delete {name}?", "All applications, teams, submissions and scores for this event will be permanently deleted.", "Delete event"). Then navigate to `/events` with the toast "Event deleted".
    - **Expected outcome:** organizers can change what is safe to change after publishing.
    - **Validation:** changing the judging deadline updates the Overview timeline; deleting an event removes it from Events.
    - **Depends on:** 14.

16. **Final verification**
    - **Files:** none new.
    - **Symbols:** none.
    - **Changes:**
      - Run `npm run format`.
      - Fix every typecheck, lint and test failure.
      - Confirm there are no hex colours in `.module.css` files and no `console.log` calls.
    - **Expected outcome:** a clean build.
    - **Validation:** `npm run typecheck && npm run lint && npm test && npm run build` pass.
    - **Depends on:** 15.

# Assumptions

- **Admin contracts:** the Admin group is implemented as its plan specifies: `AppLayout` with `handle.crumb` breadcrumbs, the shared components in `app/components/*`, `app/services/mockStore`, `simulateRequest`, `queryKeys`, `HackathonEvent` with `deadlines.judging` and `minTeamSize`, `getPublicEventUrl`, `EventPreviewCard`, and `JudgePicker`.
- **Reseeding:** bumping `STORE_VERSION` reseeds existing local stores. Losing mock data is acceptable.
- **Times:** all times are UTC per the deadline rule. The UI shows UTC explicitly.

# Stop-and-ask conditions

- **An Admin symbol listed in the Assumptions is missing**, or has a materially different shape: for example, the breadcrumb has no `handle.crumb`, or `JudgePicker` isn't reusable. Building on wrong contracts would duplicate or break Admin code. Ask: "Admin's {symbol} differs from the plan ({what you found}); should I adapt the workspace to it or refactor the Admin piece?"

# Definition of done

- [ ] All 16 steps are implemented with the named files and symbols.
- [ ] Every Hackathon design PNG matches at 1440px (no NOTE or PREVIEW controls), and every page is usable at 375px.
- [ ] Phase, countdown, team status, submission status, eligibility, attention items, scoring and the release gate all derive from data and are covered by passing tests.
- [ ] Approve and reject (single and bulk) work, history records them, and changing a decision works.
- [ ] Team management enforces approved-only, the size limits and the owner rule.
- [ ] Assign judges and release scores work, with the release gate's reasons shown.
- [ ] The Judging, Results and Settings tabs work as specified.
- [ ] `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass, with no new dependencies.
