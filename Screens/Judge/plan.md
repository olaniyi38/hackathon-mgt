# Judge implementation plan

Source designs: `Screens/Judge/Hackathon Organizer Workspace.png`, the only real Judge screen.

`Screens/Judge/EVENTS.png` is a placeholder copy of the Organizer events list. **Do not build it.**

Analysis: `Screens/Judge/report.md`. Tracker: `Screens/implementation-plan.md`.

This builds on the completed Admin and Hackathon design groups. Follow `AGENTS.md`, and reuse the existing pieces:

- tokens;
- `AppLayout`;
- the shared components;
- the mock store;
- the judging types and `app/features/judging/scoring.ts`;
- `app/features/events/deadlines.ts` and `phase.ts`;
- the services and hooks in `app/services/judging` and `app/hooks/useJudging.ts`.

## Ground rules

These are the same as earlier groups:

- **Pixel-perfect at 1440px** against the PNG.
- **Below 1024px:** the sidebar is in a sheet.
- **Below 640px:** mobile adaptations.
- **Standard states:** loading, empty and error states, validation, and toasts.
- **Not to be built:** prototype controls ("Preview state", "Preview judge", "Preview deadline passed", "Session-only prototype · no emails sent").
- **Placeholder data:** PNG values are placeholders.

## Design-issue resolutions (decided)

| Issue                                                | Resolution                                                                                                                                |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Branding: Northstar Labs / Hackathon Hub vs Identiko | Use the standard "Identiko" sidebar wordmark and "Identiko > My assignments" breadcrumb, as on the other screens.                         |
| "Switch preview role" header control                 | It is the existing header role select from Admin; nothing new to build.                                                                   |
| Which judge is signed in                             | The judge persona is Maya Thompson (`currentJudgeId` in the store). As a judge, the sidebar footer and greeting use her.                  |
| The progress card's empty gap                        | Fill it with a progress bar (8px, `var(--blue-600)` on `var(--blue-50)`).                                                                 |
| "Not started" status is missing                      | Assignments are Not started, In progress (draft score) or Scored (submitted). Each has its own button label.                              |
| Deadline passed                                      | Scores become read-only. Buttons read "View scores", and a banner says judging has closed.                                                |
| Judges assigned across several events                | Assignments are grouped by event, one section per event with its own judging deadline. The page subtitle uses the earliest open deadline. |
| No scoring screen exists                             | Inferred scoring page (step 4).                                                                                                           |
| Blind judging                                        | A judge sees only their own scores, never other judges' scores or averages.                                                               |
| What a Judge can access                              | Only `/assignments` and `/assignments/:assignmentId`. Every organizer route redirects (`RequireRole`, already built).                     |

## Lessons from the Admin run (mandatory)

- **Pixel check every screen** with `python3 scripts/compare-design.py "<design.png>" <url> <name>` while the dev server runs on http://localhost:5173. It writes `.design-compare/<name>-blend.png`, a 50/50 overlay of the design and the app. Open it with Read. Iterate until the layout is aligned (nothing doubled), apart from data differences and the NOTE/PREVIEW controls we omit. Report the mean diff for each screen.
- Seeded IDs are deterministic, so use real URLs (for example `/events/event-finance-sprint/applicants`).
- **Table column widths must be percentages** of the 1440 layout, not pixels, and action links need `white-space: nowrap`. Check every table page at 800px wide as well as 1440 and 375.
- Don't run `npm run format` on the whole repo; run `npx prettier --write app`.

# Steps

1. **Judge persona in the store and session**
   - **Files:** modify:
     - `app/services/mockStore/types.ts`
     - `app/services/mockStore/seed.ts`
     - `app/services/mockStore/store.ts`
     - `app/context/SessionContext.tsx`
   - **Symbols:** `StoreState.currentJudgeId`, `STORE_VERSION`, and `currentUser` in `SessionProvider`.
   - **Changes:**
     - Add `currentJudgeId` (Maya Thompson's member id) to the state and the seed.
     - Bump `STORE_VERSION` by 1.
     - In `SessionProvider`, `currentUser` is the `currentUserId` member when the role is `organizer`, and the `currentJudgeId` member when it is `judge`.
     - Seed extras, so the judge page shows each state:
       - Maya is assigned to:
         - Relay (Future of Finance Sprint; her submitted score → Scored);
         - Care Compass (assignment with a draft score → In progress);
         - Answer Flow (assignment with no score → Not started).
       - Care Compass and Answer Flow therefore need `submittedAt` set before the deadline in the seed. Update their seed submissions to Submitted, and keep CareCraft's demo link missing so the requirements still show 3/4.
       - She also has her submitted scores on Internal Automation Jam (released, judging closed).
   - **Expected outcome:** switching to Judge shows Maya, with assignments in all three states and one closed event.
   - **Validation:** after "Reset demo data" and switching to Judge, the sidebar footer reads "Maya Thompson / Judge".
   - **Depends on:** None.

2. **Judge logic with tests**
   - **Files:** create `app/features/judging/assignments.ts` and `app/features/judging/assignments.test.ts`.
   - **Symbols:**
     - `AssignmentStatus` = `"not_started" | "in_progress" | "scored"`;
     - `getAssignmentStatus(score)`;
     - `ASSIGNMENT_STATUS_LABELS` (Not started / In progress / Scored);
     - `getAssignmentActionLabel(status, isClosed)`:

       | Situation      | Label                |
       | -------------- | -------------------- |
       | judging closed | View scores          |
       | not started    | Start scoring        |
       | in progress    | Continue scoring     |
       | scored         | Review / edit scores |

     - `isJudgingClosed(event, now)`: true when now is after the judging deadline instant, or scores are released;
     - `validateScoreInput(criteria, criterionScores)` returns `Record<criterionId, string>`:
       - "Score this criterion." when a score is missing;
       - "Enter a whole number from 0 to {max}." when a score is out of range or not a whole number;
     - `getJudgeProgress(assignmentsWithScores)` returns {scored, total}.
   - **Changes:** pure functions only.
   - **Expected outcome:** the rules can be tested.
   - **Validation:** `npm test`. Cases:
     - the three statuses;
     - each button label, including closed;
     - closed exactly at the 17:00 UTC boundary;
     - validation messages for a missing score and for 11 against a max of 10;
     - progress counting.
   - **Depends on:** 1.

3. **Judge services and hooks**
   - **Files:** modify `app/services/judging/index.ts`, `app/hooks/useJudging.ts` and `app/services/queryKeys.ts`.
   - **Symbols:**
     - `listMyAssignments(judgeId)` returns {assignment, event, submission, teamName, trackName, score} rows for published events. Rows are sorted by event judging deadline, then project name.
     - `getMyAssignment(assignmentId, judgeId)` rejects with "Assignment not found" when the assignment belongs to another judge.
     - `saveScore({assignmentId, criterionScores, comment, status})`:
       - creates or updates the judge's `Score`;
       - rejects with "Judging has closed." when `isJudgingClosed`;
       - when `status` is `submitted`, rejects if `validateScoreInput` returns errors.
     - Query keys `judging.mine(judgeId)` and `judging.myAssignment(assignmentId)`.
     - Hooks: `useMyAssignmentsQuery`, `useMyAssignmentQuery`, `useSaveScore`.
   - **Changes:** `useSaveScore` invalidates `judging.mine`, `judging.myAssignment`, and `judging.scores(eventId)` (so organizer views stay correct).
   - **Expected outcome:** the judge UI uses only these hooks.
   - **Validation:** `npm run typecheck`.
   - **Depends on:** 2.

4. **My assignments page**
   - **Files:**
     - replace `app/routes/judge/Assignments/index.tsx`, the Admin placeholder;
     - create `app/routes/judge/Assignments/styles.module.css`;
     - create, each with `index.tsx` and `styles.module.css`:
       - `app/routes/judge/Assignments/components/ReviewProgressCard/`
       - `app/routes/judge/Assignments/components/AssignmentRow/`
   - **Symbols:** `Assignments`, `ReviewProgressCard`, `AssignmentRow`.
   - **Changes:** match `Hackathon Organizer Workspace.png`, without the preview controls.
     - **Title:** "My assignments" (30px semibold navy).
     - **Subtitle:** "Thoughtful reviews make a difference. Judging ends {MMM d, yyyy} at 5:00 PM UTC." Use the earliest deadline among events that are still open. When every event is closed: "Thoughtful reviews make a difference. Judging has closed."
     - **`ReviewProgressCard`:**
       - white card, 1px border, 12px radius, 24px padding;
       - "Your review progress" (17px semibold navy), with a "{scored} of {total} scored" pill on the right (info tone, 13px semibold);
       - the progress bar;
       - "Save drafts as you go. Submitted scores can be edited until the deadline." (15px muted).
     - **Event sections:** shown only when the judge has assignments in more than one event. Each has an event-name heading (15px semibold muted uppercase) with "Judging ends {date}" or "Judging closed" on the right.
     - **`AssignmentRow`:**
       - card, 104px tall, 24px padding;
       - the project name (20px semibold navy) with a status pill:

         | Status      | Pill tone |
         | ----------- | --------- |
         | Scored      | info      |
         | In progress | info      |
         | Not started | neutral   |

       - "{team} · {track}" (15px muted);
       - right: an outline button with an arrow (blue text, `var(--blue-200)` border, 44px tall), labelled by `getAssignmentActionLabel`, linking to `/assignments/{assignmentId}`.
     - **Empty state:** "No assignments yet", with "Organizers will assign submissions to you. Check back soon."
     - **Below 640px:**
       - title 24px;
       - the row button goes full width under the text;
       - the progress pill moves under the card title.
   - **Expected outcome:** the page matches the PNG, with live data.
   - **Validation:** at 1440px against the PNG (ignoring the prototype strip); the seed shows "1 of 3 scored" for Future of Finance Sprint, with the three row states and their labels.
   - **Depends on:** 3.

5. **Scoring page (inferred)**
   - **Files:** create:
     - `app/routes/judge/ScoreSubmission/index.tsx` and `styles.module.css`
     - `app/routes/judge/ScoreSubmission/components/CriterionScoreField/index.tsx` and `styles.module.css`
     - `app/components/ProjectLinks/index.tsx` and `styles.module.css`

     Also modify:
     - `app/routes/organizer/EventWorkspace/SubmissionDetail/index.tsx` and its styles (to use `ProjectLinks`);
     - `app/main.tsx` (route `assignments/:assignmentId`, crumb "My assignments / Score").

   - **Symbols:** `ScoreSubmission`, `CriterionScoreField`, `ProjectLinks`.
   - **Changes:**
     - **`ProjectLinks`:** extract the link tiles from `SubmissionDetail` into this shared component, with no visual change to the organizer page.
     - **Page layout:** the visual language of `SUBMISSIONS-1.png`.
       - A "Back to my assignments" link.
       - **Left card (740px):**
         - the project name, "Submitted by {team} · {track}", and "Submitted {MMM d, h:mm a}";
         - "Project description";
         - "Project links" via `ProjectLinks`.
       - **Right card "Your scores" (327px):**
         - a `CriterionScoreField` per criterion;
         - a divider;
         - "Weighted total", showing `getWeightedScore` live as "{n} / 100", or "—" until every criterion is scored;
         - "Comments for organizers (optional)": a textarea, max 1000 characters.
       - **Buttons**, under the right card:
         - "Submit scores" (navy, full width). After the first submission it reads "Update scores".
         - "Save draft" (outline, full width).
     - **`CriterionScoreField`:**
       - the name (15px semibold) and description (13px muted);
       - "max {max} · {weight}%" on the right (12px muted);
       - input:
         - when `maxScore` ≤ 10: a segmented row of buttons 0…max (36px square, the selected one blue with white text);
         - otherwise: a 96px number input;
       - inline error from `validateScoreInput`.
     - **Behaviour:**
       - Changes autosave as a draft after 800ms (`useDebouncedCallback`), unless the score is already submitted. A submitted score only changes on "Update scores".
       - Show "Draft saved · {relative time}" under the title, as in the wizard.
       - Submit runs validation: with errors, it scrolls to the first error and doesn't call the service. On success: the toast "Scores submitted for {project}" and navigate to `/assignments`.
       - **Closed:** a warning banner "Judging has closed. Your scores are read-only." Fields are disabled and the buttons hidden.
       - **Not the judge's assignment:** `NotFound`.
     - **Below 1024px:** the cards stack, with scores first.
     - **Below 640px:** a sticky bottom bar holds "Save draft" and "Submit scores" (1:2); segmented buttons wrap to 2 rows when max is 10.
   - **Expected outcome:** judges can score with drafts and submit, read-only after the deadline, and organizer averages update.
   - **Validation:**
     - Scoring Answer Flow 8/7/9 and submitting returns to the list with "Scored" and the progress "2 of 3 scored".
     - The organizer Judging tab then shows the new score count.
     - Internal Automation Jam assignments open read-only.
   - **Depends on:** 4.

6. **Final verification**
   - **Files:** none new.
   - **Symbols:** none.
   - **Changes:** `npm run format`, then fix all failures.
   - **Expected outcome:** a clean build.
   - **Validation:** `npm run typecheck && npm run lint && npm test && npm run build`.
   - **Depends on:** 5.

# Assumptions

- **Earlier contracts:** the Hackathon design group is implemented per its plan: `JudgeAssignment`, `Score`, `getWeightedScore`, `getDeadlineInstant`, `app/services/judging`, `SubmissionDetail` with link tiles, and `RequireRole` from Admin.
- **Persona:** Maya Thompson is the judge persona, which follows from the PNG's preview judge and the seed.

# Stop-and-ask conditions

- **A Hackathon design symbol listed in the Assumptions is missing**, or its shape differs (for example, `Score` has no `status`). Ask: "{symbol} differs from the plan ({found}); adapt the judge flow or change the workspace model?"

# Definition of done

- [ ] `/assignments` matches the PNG at 1440px (without prototype controls) and works at 375px.
- [ ] The three assignment states, their button labels, the progress bar and the per-event grouping work from data.
- [ ] The scoring page autosaves drafts, validates and submits, is read-only after the deadline, and enforces blind judging.
- [ ] Judge scores show up in the organizer's Judging tab, Results tab and release gate.
- [ ] Judges can't reach organizer routes.
- [ ] `assignments.test.ts` passes, along with typecheck, lint, test and build.
