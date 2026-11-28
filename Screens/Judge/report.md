# Judge screens: analysis report

> **Decisions from the product owner (applied to this report):**
>
> - Admin and Organizer are one role, called **Organizer**. There is no separate Administrator role. The roles are **Organizer** and **Judge** (plus participants).
> - Placeholder values in the mockups (names, counts, dates, duplicate rows) are not issues. This report covers the logic and flow the screens represent.
> - Loading, empty and error states, form validation and success toasts are assumed everywhere, so they aren't listed as gaps.

Folder: `Screens/Judge` (2 PNGs). Compared against `Screens/Admin`, `Screens/Organizer` and `Screens/Hackathon design`.

- **[SEEN]** marks what is visible in the image.
- **[INFER]** marks an inference.
- Lead review: the main claims below were checked against the images.

## 1. Summary

What a Judge does in these designs [SEEN]:

- Lands on a single page, **My assignments**, which is the only item in the sidebar.
- Sees a review-progress card ("1 of 2 scored").
- Sees a list of assigned projects, each with a status (Scored or In progress).
- Opens a project with **Review / edit scores** or **Continue scoring**.
- The page states two rules: "Save drafts as you go. Submitted scores can be edited until the deadline." and "Judging ends Dec 4, 2026."

The two files are not what their names suggest:

- `Hackathon Organizer Workspace.png` **is the real Judge view**, despite its name. It shows "Switch preview role: Judge", and the sidebar footer gives the role as "Judge".
- `EVENTS.png` **is not a real Judge view**. It is the Organizer/Admin Events table with:
  - the sidebar cut down to one item;
  - the title changed to "My assignments";
  - "Create event", "Continue setup", "Manage", the "Administrator" role pill and the "Administrator" footer all left in place.

  It is a copy-and-paste placeholder (lead-verified).

**Not designed:** the scoring form, the rubric, the judge's submission detail, submit and confirm steps, the deadline-passed state, and results.

## 2. Navigation and layout

- **Shared shell [SEEN]:**
  - dark navy left sidebar, about 240px wide, with a solid blue active pill;
  - top header with a breadcrumb on the left and role and account controls on the right;
  - light grey-blue page background;
  - white, bordered, rounded cards.
- **Sidebar nav:** both files have exactly one item, **My assignments** (clipboard icon, active).
- **Brand block:**
  - Workspace screen: square asterisk logo, "Northstar Labs", with "Hackathon Hub" underneath.
  - `EVENTS.png`: the "Identiko" wordmark, as in Admin and Organizer.
- **Footer (both files):** avatar "AM", "Alex Morgan", a role label and a "…" menu. The role reads "Judge" in the Workspace screen and "Administrator" in `EVENTS.png`.
- **Header:**
  - `EVENTS.png`: breadcrumb "Identiko > Events", an "Administrator" dropdown pill, a help (?) icon, and the AM avatar with a chevron.
  - Workspace screen: breadcrumb "Northstar Labs > My assignments", the AM avatar with a two-line "Switch preview role / Judge" control and a chevron, and a help (?) icon.

## 3. Screen by screen

### 3.1 `Hackathon Organizer Workspace.png` (the real Judge landing page)

- **Purpose:** the judge's home page, showing review progress and assigned submissions.
- **Likely route [INFER]:** `/judge/assignments`, or `/assignments` inside the workspace.
- **Elements, top to bottom:**
  - Title "My assignments", with the subtitle "Thoughtful reviews make a difference. Judging ends Dec 4, 2026."
  - Top right: a "Preview state" select showing "Ready". The other options are not visible.
  - A prototype strip containing:
    - a "Preview judge" select set to Maya Thompson;
    - a "Preview deadline passed" checkbox, unchecked;
    - the text "Session-only prototype · no emails sent".
  - A "Your review progress" card with the badge "1 of 2 scored" and the text "Save drafts as you go. Submitted scores can be edited until the deadline." There is an empty gap between the title and the text, where a progress bar may be missing.
  - Assignment row 1: **Relay**, badge "Scored", sub-line "Signal Studio · Agent assistance", outlined button "Review / edit scores →".
  - Assignment row 2: **Care Compass**, badge "In progress", sub-line "CareCraft · Customer insights", outlined button "Continue scoring →".
- **States shown:** preview state "Ready", with two assignments (one Scored, one In progress). The other preview states and the deadline-passed variant are not shown.
- **Actions:** each row's button goes to a scoring screen, which has not been designed.
- **Prototype controls:** the preview controls are prototype scaffolding and must not ship. They do show which states the designers intended.

### 3.2 `EVENTS.png` (labelled Judge, but really the Organizer Events list)

- **Elements:**
  - Title "My assignments", subtitle "Judging ends Dec 4, 2026".
  - A primary "+ Create event" button.
  - A "Search event" input and an "All Status" select.
  - A table with the columns Event name | Status | Dates | Action:
    - each event name has a calendar icon tile, blue for Draft and grey otherwise;
    - status pills are Draft (grey), Published (green) and Ongoing (blue);
    - dates read like "Sep 16 – Oct 18, 2025";
    - the action is "Continue setup →" for Draft and "Manage →" for Published or Ongoing.
  - 8 rows of repeated data: AI for Customer Care (Draft) ×3, Climate Data Challenge (Published) ×1, Future of Finance Sprint (Ongoing) ×4.
- **States:** populated only. There is no empty, loading or no-results state.
- **Problems:**
  - It offers organizer actions (Create event, Continue setup, Manage).
  - The rows are events, not assigned submissions.
  - The role pill says "Administrator".

## 4. Data model implied [INFER from labels]

- **JudgeAssignment:** judge_id, submission_id, event_id, and status (`not_started` | `in_progress` | `scored`). `not_started` is inferred; it is not shown.
- **Submission / Project:** name, team name and track. These match `Hackathon design/SUBMISSIONS.png`.
- **Score:** judge_id, submission_id, per-criterion scores (not shown), status (`draft` | `submitted`), and updated_at. The screen states [SEEN] that drafts are allowed and that submitted scores can be edited until the deadline.
- **Event:** name, status (Draft | Published | Ongoing), start and end dates, and a judging deadline (Dec 4, 2026).
- **Workspace / Company:** "Northstar Labs" ("Hackathon Hub").
- **User / role:** roles are Organizer and Judge. Member statuses are Active and Invited (from `Admin/ORGANIZER ACCESS.png`).
- **Progress:** derived as scored ÷ assigned.

## 5. Reusable components and shadcn equivalents

| UI element                                    | shadcn equivalent                   |
| --------------------------------------------- | ----------------------------------- |
| Sidebar shell with brand, nav and user footer | Sidebar                             |
| Breadcrumb header                             | Breadcrumb                          |
| Role pill and account menu                    | Select or DropdownMenu, with Avatar |
| Status badges                                 | Badge variants                      |
| Progress card                                 | Card, optionally with Progress      |
| Assignment row with a button                  | Card with an outline Button         |
| Events table                                  | Table                               |
| Search and status filter                      | Input and Select                    |
| Prototype strip (development only)            | Select and Checkbox                 |
| Help icon                                     | Ghost icon Button                   |

## 6. How this fits with the other folders

- **Shell:** the shell and design tokens are the same as Admin and Organizer. The Judge shell is a reduced version with one nav item.
- **`EVENTS.png`:** `Judge/EVENTS.png` matches `Organizer/EVENTS.png` and `Admin/EVENTS.png`, apart from the title, the subtitle and the trimmed sidebar.
- **Event workspace tabs** (from `Hackathon design`): Overview, Applicants, Teams, Submissions, Judging, Results and Settings. There are no screens for the Judging or Results tabs.
- **Organizer-side judging screens:**
  - `SUBMISSIONS.png` has the columns Team/project, Track, Submitted, Status and Requirements.
  - `SUBMISSIONS-1.png`, the submission detail, has Requirements, links (Live demo, Repository, Demo video), and the buttons **Assign judges** and **Release scores** (disabled).
- **Data consistency:** the judge's projects match submission rows in `SUBMISSIONS.png`: Relay by Signal Studio, and Care Compass by CareCraft.
- **How judges are added:** judges are presumably created through `Admin/INVITE A PERSON.png` (Email plus a Role select that defaults to Organizer; Judge is presumably one of the role options [INFER]). `ORGANIZER ACCESS.png` carries the note "Exact role permissions to be confirmed."
- **What a Judge doesn't get:** they see only their assignments, with no Create event, Company settings or Organizer access. The role switcher is a preview control.

## 7. Issues, gaps and open questions

### Mislabelled files

1. `Hackathon Organizer Workspace.png` is the real Judge screen. Rename it, for example to `MY ASSIGNMENTS.png`.
2. `EVENTS.png` is an Organizer/Admin screen renamed "My assignments". Treat it as a placeholder: either don't implement it for Judges, or have it redesigned.

### Missing Judge screens

- Scoring form.
- Rubric and criteria: names, weights and scale.
- Judge's submission detail. This should be a read-only version without Assign judges or Release scores.
- Score summary and review before submitting, plus a confirmation.
- Leaderboard and results.
- Feedback to teams.
- Conflict of interest and recusal.
- Judge onboarding: accepting the invite and reading the guidelines.
- Switching between events or workspaces.
- Queue navigation: next and previous, search, filter and sort.
- Notifications and deadline reminders.
- The organizer's **Judging** and **Results** tabs: assigning judges, setting up criteria, tracking progress and releasing scores.

### Missing flow states

Flow states the designs imply but don't show:

- **Not started:** an assignment the judge hasn't opened yet. Its button would read "Start scoring".
- **Deadline passed:** scores become read-only and the buttons change to "View scores". The "Preview deadline passed" checkbox hints at this.
- **All scored:** the progress card shows completion.
- **Scores released:** whether judges then see the results.
- **More than one event:** whether assignments are grouped by event, since a judge can be assigned to several.

### Assignment status logic

- **Assignment status:** Not started → In progress (draft scores saved) → Scored (submitted). Submitted scores stay editable until the judging deadline.
- **Button label follows status:** "Start scoring", "Continue scoring", or "Review / edit scores".
- The sub-line "Signal Studio · Agent assistance" is team · track.

### Unclear permissions

Open questions about what a Judge can see and do:

- Can a Judge see applicants, team members, or other judges' scores (blind judging)?
- Can a Judge see results before they are released?
- Does a Judge see only their assigned submissions, or all of them?
- Are judge permissions scoped per event or per workspace?
- Can organizers override scores?
- Can scores be edited after the deadline?
- What does an invited judge see before accepting?
- "Switch preview role", "Preview judge" and "Preview state" are prototype controls; do not build them.
- Is there a Judge dashboard, profile page or sign-out beyond the "…" menu?

### Recommendation

- Treat `Hackathon Organizer Workspace.png` as the only authoritative Judge design.
- Request designs for:
  - the scoring form and rubric;
  - the deadline-passed and empty states;
  - the organizer's Judging and Results tabs.
- Agree what a Judge can see beyond their assignments.
