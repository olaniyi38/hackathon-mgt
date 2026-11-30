# Screens/ORG report (Organizer: source of truth)

Drafted by a Sonnet subagent and validated by the lead against every PNG. `Screens/ORG` replaces `Screens/Organizer`, which was a mistaken copy of `Screens/Admin`.

## 1. What ORG changes

| ORG file                          | Compared with                 | Difference                                                                                                |
| --------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------- |
| CREATE EVENT, -1 … -7, EVENTS     | `Admin/` same name            | Sidebar only: Dashboard and Events. Body and header identical. CREATE EVENT-7 is only a shorter artboard. |
| OVERVIEW, TEAMS, TEAMS-1, TEAMS-2 | `Hackathon design/` same name | Sidebar only.                                                                                             |
| DASHBOARD ORGANIZER               | `Admin/` same name            | A completely new design (section 2).                                                                      |

ORG has no Company settings, Organizer access, Invite or Remove screens: those are admin-only. Applicants, Submissions and Reject come from Hackathon design unchanged.

## 2. Organizer dashboard (1440px)

- **Chrome:** the sidebar has Dashboard (active) and Events. The header role select reads "Organizer". The PNG ends at y=1283; the rest is white canvas.
- **Page header:** "Welcome back, {first name}"; subtitle "Here's what needs your attention." (the PNG typo "what's needs" is fixed); "+ Create event" primary button (147×40).
- **Stats:** four equal cards, 272×128 with 16px gaps:
  - **Events** (calendar): the organizer's events that aren't completed.
  - **Applicants waiting** (users): pending applications across live events.
  - **Teams incomplete** (warning triangle): teams below the minimum size across live events.
  - **Submissions due** (clock): a duration, the time until the nearest open submission deadline ("3 days").
- **Needs your attention:** one full-width card (1136 wide, padding 24) with the title, the subtitle "A few useful next steps, in one place." and four aggregate rows of about 77px, each with an outline button:
  1. N applications waiting for review → Review applicants
  2. N teams have missing members → View teams
  3. Submissions close in N days → View submissions
  4. N submissions not yet assigned to judges → Assign judges
- **Your events:** a card with the subtitle "The three events you manage in this pilot."
  - The table has a tinted 44px header (Event name, Status, Dates, Action) with larger header text than the admin table.
  - Rows are about 77px, with a blue name link, a status pill, the dates and an outline action (Continue setup / Manage).
  - The completed event is not listed.
  - A "View all events" outline button sits below the table.
- **Absent compared with admin:** People card, Quick actions, the Invite / Company settings / Manage access links, and the per-event attention rows.

## 3. Mapping to the app

- Navigation (`NAVIGATION_BY_ROLE.organizer`) and route guards already match ORG.
- Events, the setup wizard, the published page and the workspace are the same code for both roles.
- **Gap:** the organizer currently sees the admin dashboard with parts hidden. Its stats (Total events, Active organizers, Judges, Pending invitations) and its per-event attention card contradict ORG.

## 4. Issues and resolutions

| Issue                                                                                                        | Resolution                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The header select reads "Administrator" on 13 ORG screens, and the footer reads "Alex Morgan, Administrator" | Design slips. The select and footer follow the active role (Organizer, Priya Shah).                                                                                                                              |
| "Your events": events have no owner field                                                                    | No ownership model. Organizers share the workspace, so "Your events" are all events that aren't completed. Subtitle "The events you manage."                                                                     |
| The completed event is missing from the list and the stat                                                    | The Events stat and "Your events" cover draft, published and ongoing events. Completed events stay on /events.                                                                                                   |
| Aggregate attention rows need one link target                                                                | Counts are summed across live events. The button opens the tab of the event contributing most (or the nearest deadline for row 3). Rows with zero are hidden; when nothing is left, show "You're all caught up." |
| "Submissions due" is a duration                                                                              | The nearest future submissions deadline across live events: "Today", "1 day", "N days", or "None" when no deadline is open.                                                                                      |
| "Not yet assigned to judges"                                                                                 | Submitted or late submissions with no judge assignment. Links to the Judging tab.                                                                                                                                |
| The stats and attention rows must agree                                                                      | Computed together by one pure function.                                                                                                                                                                          |
| "Admin actions to be confirmed" NOTE and the disabled Manage team on the team sheet                          | A design note, so not built. Manage team stays enabled.                                                                                                                                                          |
| Artboard heights (1607, 1032, 1278)                                                                          | Canvas artifacts; ignored.                                                                                                                                                                                       |
