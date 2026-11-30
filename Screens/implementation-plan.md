# Screens implementation tracker

This is the end-to-end process for turning `Screens/` designs into the app. **Reread this file before starting each screen group**, and update the "Lessons" section after each run.

## Process for each screen group

1. **Validate the report.** Reread `Screens/<group>/report.md` and open every PNG. Fix wrong claims in the report.
2. **Plan.** Use the planner skill to write `Screens/<group>/plan.md`.
   - Include pixel-perfect desktop at 1440px.
   - Include the responsive rules: below 1024px the sidebar is a sheet; below 640px mobile.
   - Assume standard states (loading, empty, error, validation, toasts).
   - Record every design issue together with its chosen resolution.
3. **Delegate.** One Sonnet 5.5 subagent at **medium** effort implements `plan.md` with the executor skill, then reports.
4. **Validate.** Run the dev server (`.claude/launch.json` → `hackathon-mgt`).
   - **Desktop:** check each screen at 1440px side by side with its PNG. A pixel overlay diff is a guide, not a gate.
   - **Mobile:** check usability at 375px.
   - **Flows:** exercise them end to end.
   - **Checks:** run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`.
5. **Fix.** Correct any differences, either directly or by sending the subagent a follow-up.
6. **Finalize.** Mark the group complete below and make a local git commit (never push).

## Global decisions

- **Roles:** `admin` (Administrator, signed in as Alex Morgan) sees the whole Admin folder; `organizer` (Priya Shah) runs events: Dashboard and Events only, no Company settings or Organizer access; `judge` is unchanged. `Screens/ORG` is the Organizer source of truth; `Screens/Organizer` is obsolete (a copy of Admin).
- **Data:** a mock store in localStorage (`app/services/mockStore`), behind typed services and TanStack Query hooks.
- **Login:** none for now. The header role select switches roles, and the account menu has "Reset demo data".
- **Missing designs:** build them in the same visual language and mark them as inferred in the plan.
- **Mock data:** PNG values are placeholders. Implement the logic and flow, not the literal values.
- **Design notes:** never build NOTE banners or prototype "Preview" controls.
- **Tests:** Vitest for pure logic only.

## Status

| Group            | Report validated | Plan                                  | Implemented | Validated | Complete | Commit      |
| ---------------- | ---------------- | ------------------------------------- | ----------- | --------- | -------- | ----------- |
| Admin            | ✅               | ✅ [plan](Admin/plan.md)              | ✅          | ✅        | ✅       | see git log |
| Hackathon design | ✅               | ✅ [plan](Hackathon%20design/plan.md) | ✅          | ✅        | ✅       | see git log |
| Judge            | ✅               | ✅ [plan](Judge/plan.md)              | ✅          | ✅        | ✅       | see git log |
| ORG (Organizer)  | ✅               | ✅ [plan](ORG/plan.md)                | ✅          | ✅        | ✅       | see git log |

## Issue resolutions

### Admin

| Issue                                                          | Resolution                                                                                                        |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `COMPANY SETTINGS.png` is the wrong frame (a copy of Events)   | Inferred settings page: workspace profile, URL slug, support email, logo, default brand colour.                   |
| The submissions deadline is asked for in step 1 and step 4     | One field (`deadlines.submissions`) shown in both places, with a helper note.                                     |
| "Format" in the preview has no input                           | Added a Format select (Online / In person / Hybrid) to step 1.                                                    |
| The workspace timeline needs a "Judging ends" date             | Added a 4th key deadline, "Judging", to step 1.                                                                   |
| The Teams tab shows a minimum team size                        | Added a "Minimum team size" stepper to step 2.                                                                    |
| `-5`/`-6` show Publish enabled while "Has errors"              | One checklist drives both the stepper state and the Publish button.                                               |
| Back looks disabled on every step                              | Back is enabled from step 2; Continue is hidden on step 5.                                                        |
| Delete controls are missing for questions, tracks and criteria | A trash icon appears when there is more than one item (inferred).                                                 |
| The Organizer access icon is inconsistent                      | The `Users` icon in every state.                                                                                  |
| The remove dialog doesn't name the person                      | The body names the person; the title is kept.                                                                     |
| The "Administrator" label                                      | Rendered as the `admin` role, labelled Administrator.                                                             |
| Admin vs Organizer                                             | Identical PNGs; Administrator renders the Admin folder as designed, Organizer is limited to Dashboard and Events. |
| Event status vs phase                                          | Status is derived from `publishedAt` and the dates: Draft, Published, Ongoing, Completed.                         |

### ORG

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

### Hackathon design

| Issue                                                | Resolution                                                                                                       |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| The workspace sidebar has no Dashboard item          | The standard Organizer navigation is used.                                                                       |
| Phase vs status vs stage                             | One derived `getEventPhase` drives the header badge and the Current stage card. Deadlines close at 17:00 UTC.    |
| A decided applicant is still offered both decisions  | The footer shows the decision with "Change decision" (opposite action only), and history records every decision. |
| Pending applicants in teams; pending invites counted | Only approved applicants can join teams, and only joined members count.                                          |
| Two submission vocabularies                          | One `SubmissionStatus`, with requirement completeness shown separately.                                          |
| Manage team / Release scores disabled with no reason | Manage team is enabled (add, remove, transfer owner). Release is gated with an explicit reason.                  |
| Judging, Results, Settings, Assign judges            | Inferred designs built in the same visual language.                                                              |

### Judge

| Issue                                                           | Resolution                                                                                                                                                |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EVENTS.png` is a placeholder copy of the organizer list        | Not built. `Hackathon Organizer Workspace.png` is the real Judge screen.                                                                                  |
| Northstar Labs vs Identiko branding; prototype preview controls | Identiko shell; preview controls not built. The header role select is the role switcher.                                                                  |
| Which judge is signed in                                        | Maya Thompson (`currentJudgeId`).                                                                                                                         |
| The progress card's empty gap                                   | Progress bar. Progress counts open events only; closed events are listed after open ones.                                                                 |
| No scoring screen                                               | Inferred `/assignments/:id`: segmented score inputs, live weighted total, autosaved drafts, Submit / Update, read-only after the deadline, blind judging. |

## Lessons (update after each group)

- Subagents cannot write report or markdown files with the Write tool here. Have them return text, or let the lead write those files.
- **Use `scripts/compare-design.py "<design.png>" <url> <name>`** for pixel checks. It screenshots the route headlessly at the PNG's exact size, with a fresh profile (fresh seed), and writes `<name>-blend.png` (a 50/50 overlay) and `<name>-side.png` into `.design-compare/`. Give it to the implementing agent **up front**, and require an aligned blend for every screen before it reports. In Admin, the first pass scored 5–7/255 mean diff, and one tuning pass brought the dashboard to 2.9.
- **Check tablet (800px), not only 1440 and 375.** Admin tables used fixed pixel column widths and overflowed between 640 and 1023px. Plans must say: table column widths in **percent** (derived from the 1440 layout), and `white-space: nowrap` on action links.
- `npm run format` also reformats the Screens markdown. That's harmless, but expect the diffs.
- Seeded IDs are deterministic (for example `event-ai-customer-care`), so URLs can be used directly in compare runs.
- **Hackathon design validation:** overlay diffs on the overview (5.1), applicants (6.3), teams (4.2) and submissions (4.4). The sheet overlays (about 17) include the design's blurred backdrop. Lead fixes: larger attention buttons (46px, 18px text), attention and timeline spacing, and a scroll-fade hint on the tab strip below 1024px. Flows checked: approve and change decision, the released results leaderboard, the settings save updating the header and breadcrumb, add member (agent), reject (agent), and delete event (agent).
- **Judge validation:** overlay diff 7.5 on `/assignments`, where the design's prototype strip and fewer rows account for the remainder. 375px and 800px checked. A Playwright end-to-end run had the judge score 8/7/9 (total 79/100, progress 1→2 of 3) and the organizer Judging tab move from 1/4 to 2/4. Lead fix: open events listed first, with progress counting open work only.
- `scripts/compare-design.py` now uses Playwright, so `--role judge` captures judge pages and `--width N` captures responsive widths.
- If an agent stops on a usage limit, resume it with SendMessage; its state is kept.
- **Check agents early.** A `git status` showing no changes 40 minutes in turned out to be the agent still reading. Ask for a status instead of waiting blind.
- Admin validation evidence: overlay diffs on the dashboard (2.9), events (5.1), access (5.9), wizard steps 1–5 (4.9–5.4; step 3's PNG is cropped). Mobile at 375px and tablet at 800px were checked visually. Flows checked: invite (with the duplicate guard), self-remove and role-change guards, the role redirect, and create → publish (by the agent).
- **Pages must fill wide desktops.** Never cap a page or step container with the 1440 PNG's pixel width (the workspace used `max-width: 1092px`, the setup steps 856px, Company settings 720px). Containers flex to the available width. Only individual inputs keep readable max widths inside cards. Check at 1920 as well as 1440.
