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

- **Roles:** `organizer` (drawn as "Administrator" in the PNGs) and `judge`. Ignore `Screens/Organizer`, which duplicates Admin.
- **Data:** a mock store in localStorage (`app/services/mockStore`), behind typed services and TanStack Query hooks.
- **Login:** none for now. The header role select switches roles, and the account menu has "Reset demo data".
- **Missing designs:** build them in the same visual language and mark them as inferred in the plan.
- **Mock data:** PNG values are placeholders. Implement the logic and flow, not the literal values.
- **Design notes:** never build NOTE banners or prototype "Preview" controls.
- **Tests:** Vitest for pure logic only.

## Status

| Group | Report validated | Plan | Implemented | Validated | Complete | Commit |
|---|---|---|---|---|---|---|
| Admin | ✅ | ✅ [plan](Admin/plan.md) | ⏳ | ⏳ | ⏳ | |
| Hackathon design | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | |
| Judge | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | |

## Issue resolutions

### Admin

| Issue | Resolution |
|---|---|
| `COMPANY SETTINGS.png` is the wrong frame (a copy of Events) | Inferred settings page: workspace profile, URL slug, support email, logo, default brand colour. |
| The submissions deadline is asked for in step 1 and step 4 | One field (`deadlines.submissions`) shown in both places, with a helper note. |
| "Format" in the preview has no input | Added a Format select (Online / In person / Hybrid) to step 1. |
| The workspace timeline needs a "Judging ends" date | Added a 4th key deadline, "Judging", to step 1. |
| The Teams tab shows a minimum team size | Added a "Minimum team size" stepper to step 2. |
| `-5`/`-6` show Publish enabled while "Has errors" | One checklist drives both the stepper state and the Publish button. |
| Back looks disabled on every step | Back is enabled from step 2; Continue is hidden on step 5. |
| Delete controls are missing for questions, tracks and criteria | A trash icon appears when there is more than one item (inferred). |
| The Organizer access icon is inconsistent | The `Users` icon in every state. |
| The remove dialog doesn't name the person | The body names the person; the title is kept. |
| The "Administrator" label | The role is labelled Organizer everywhere. |
| Event status vs phase | Status is derived from `publishedAt` and the dates: Draft, Published, Ongoing, Completed. |

## Lessons (update after each group)

- Subagents cannot write report or markdown files with the Write tool here. Have them return text, or let the lead write those files.
