# Admin screens (Organizer role): analysis report

> **Decisions from the product owner (applied to this report):**
>
> - Admin and Organizer are one role, called **Organizer**. There is no separate Administrator role. The roles are **Organizer** and **Judge** (plus participants).
> - Placeholder values in the mockups (names, counts, dates, duplicate rows) are not issues. This report covers the logic and flow the screens represent.
> - Loading, empty and error states, form validation and success toasts are assumed everywhere, so they aren't listed as gaps.

Folder: `Screens/Admin` (14 PNGs). All frames are 1440px-wide desktop designs; there are no mobile or tablet frames.

- **[SEEN]** marks what is visible in the image.
- **[INFER]** marks an inference.
- Lead review: these claims were checked against the images:
  - `Organizer/` is visually identical to `Admin/` (pixel comparison).
  - `COMPANY SETTINGS.png` shows the Events list.
  - The wizard step order below is correct.
  - `CREATE EVENT-5.png` and `CREATE EVENT-6.png` are byte-identical.

## 1. Summary

The **Organizer** (drawn as "Administrator" in the mockups) manages one company workspace. The invite text calls it "Northstar Labs"; the product brand is "Identiko".

What they can do [SEEN]:

- see company-wide stats;
- create hackathon events through a 5-step wizard (draft, review, publish);
- list and search events;
- invite and remove people (other Organizers and Judges) under **Organizer access**.

Published events get a shareable public page link.

The Organizer has full control over people and events in the workspace.

## 2. Navigation and layout

The shell is the same on every screen [SEEN]:

- **Sidebar:** dark navy, about 240px wide, with the wordmark "Identiko". The active item is a solid blue pill.
- **Sidebar items** (exactly four, in this order): **Dashboard**, **Events**, **Company settings**, **Organizer access**.
- **Sidebar footer:** avatar "AM", "Alex Morgan", "Administrator", and a "…" button. [INFER] The button opens a profile or logout menu.
- **Header:**
  - Left: breadcrumb "Identiko > {Page}". The wizard shows "Identiko > Events / Create event".
  - Right: an "Administrator" dropdown, a help (?) icon, and the "AM" avatar with a chevron. [INFER] The dropdown is a role or workspace switcher.
- **Page:** light grey-blue background with white cards. Primary buttons are navy; secondary actions are blue outline buttons or links with arrows.
- **Status chips:**

  | Chip      | Colour |
  | --------- | ------ |
  | Draft     | grey   |
  | Published | green  |
  | Ongoing   | blue   |
  | Completed | grey   |
  | Active    | green  |
  | Invited   | amber  |
  | Optional  | grey   |

- **NOTE banners:** the yellow "NOTE" banners are the designers' open questions, not product UI. **Do not implement them.**
- **Oddities:**
  - The Organizer access item uses a calendar icon when active but a people icon when inactive.
  - "Events" stays highlighted while the wizard is open.

## 3. Screen by screen

### `DASHBOARD ORGANIZER.png` (route [INFER] `/dashboard`)

This is the Organizer dashboard.

- **Header:** "Welcome back, Ada", subtitle "Here's what's happening across your company.", and a **+ Create event** button.
- **Stat cards:** Total events 4 · Active organizers 3 · Judges 6 · Pending invitations 2.
- **"Events needing attention"** card. Each row has a **Review applicants →** button:
  - Climate Data Challenge: 12 waiting for review
  - Future of Finance Sprint: 4 waiting for review
  - Internal Automation Jam: 12 waiting for review
- **"People"** card (recent invites):
  - Daniel Kim (Judge · Invitation pending)
  - Priya Shah (Organizer · Recently joined)
  - Jordan Lee (Organizer · Invitation pending)
  - Button **Manage access →**
- **"Quick actions"** card: **+ Create event**, **Invite person**, **Company settings**.
- **"Recent events"** table (Event name | Status | Dates | Action):

  | Event                    | Status    | Dates                 | Action         |
  | ------------------------ | --------- | --------------------- | -------------- |
  | AI for Customer Care     | Draft     | Sep 16 – Oct 18, 2025 | Continue setup |
  | Climate Data Challenge   | Published | Jun 2 – Jul 11, 2025  | Manage         |
  | Future of Finance Sprint | Ongoing   | May 12 – Jun 20, 2025 | Manage         |
  | Internal Automation Jam  | Completed | Feb 3 – Mar 7, 2025   | View event     |

  A **View all events →** button sits below the table.

- **Where things lead:**
  - Review applicants → applicant review (the `Hackathon design` Applicants tab).
  - Manage access → Organizer access.
  - Invite person → the invite modal.
  - Manage and View event → event overview (the `Hackathon design` Overview).
  - Continue setup → resumes the wizard [INFER].

### `EVENTS.png` (route [INFER] `/events`)

- Title "Events", subtitle "Create and manage your company hackathons.", **+ Create event** button.
- Filters: a search input ("Search event") and an "All Status" select.
- Table columns: Event name (with a calendar icon tile, blue for Draft and grey otherwise) | Status | Dates | Action.
  - Draft rows: **Continue setup →**
  - Published and Ongoing rows: **Manage →**
  - Completed rows: **View event →** (seen on the dashboard only)
- The 8 rows are repeated placeholder data.
- Missing: pagination, sorting, empty and loading states, and a row menu (delete, duplicate, archive).

### `COMPANY SETTINGS.png` (route [INFER] `/company-settings`)

**This is the wrong frame.** It is the Events list with only the title, the breadcrumb and the sidebar highlight changed. It still has the subtitle "Create and manage your company hackathons." and the Create event button. No company settings design exists.

### Create event wizard (route [INFER] `/events/new` and `/events/:id/setup`)

Elements shared by every step:

- A left stepper titled "EVENT SETUP" with 5 steps. Each step shows one of these states: Not started, In progress, Complete, Has errors.
- A header with a "STEP n OF 5" label, the step title, a green-dot autosave indicator ("Draft saved · 2 min ago") and a **Save and exit** button.
- A footer with **Back** and **Continue →**. Back looks disabled on every step.

**The filenames are not in step order.** The real order, from the stepper:

| Step    | File                                   |
| ------- | -------------------------------------- |
| 1       | `CREATE EVENT.png`                     |
| 2       | `CREATE EVENT-1.png`                   |
| 3       | `CREATE EVENT-3.png`                   |
| 4       | `CREATE EVENT-2.png`                   |
| 5       | `CREATE EVENT-4.png`, then `-5` / `-6` |
| Success | `CREATE EVENT-7.png`                   |

#### Step 1: Event details (`CREATE EVENT.png`)

- **Event details** card:
  - Event name* (text)
  - Description* (textarea), with the helper "Shown on the shareable event page."
  - Start date* and End date*. Both are empty, with no placeholder or calendar icon.
- **Key deadlines** card ("You can adjust these while the event is still a draft."): three small inputs, Applications, Submissions and Results.
- **Challenge tracks** card: TRACK 1 with a name and a description, plus **+ Add track**. There is no remove control.
- **Event branding** card: logo upload, and a brand colour (swatch plus hex, "#1A4CDB").
- **Live preview** (right column) showing the public event page card:
  - a logo tile and an "Applications open" chip;
  - the title and description;
  - an **Apply to participate** button;
  - "Starts Sep 16, 2025" and "Format Online".

#### Step 2: Participation (`CREATE EVENT-1.png`)

- **Application questions:** two questions, each with a "Required question" checkbox, plus **+ Add question**. There are no controls for deleting, reordering or choosing an answer type.
- **Eligibility requirements:** checkbox tiles (at least 18 years old, located in an eligible country, works in a relevant role, agrees to event terms), plus **+ Add custom rule**. There is no way to say which countries are eligible.
- **Application review:** a "Manual review by organizers" switch. When it's off, eligible applications are approved automatically.
- **Team rules:**
  - an "Allow teams" switch;
  - a "Maximum team size" stepper (4, including the team creator);
  - a "Participant invitations" switch.
- NOTE: "Open question: confirm eligibility decisions and applicant notification rules."

#### Step 3: Optional modules (`CREATE EVENT-3.png`)

- Info banner: "Keep setup simple…"
- **Identity verification:** marked Optional, with a switch (off).
- **Developer documentation and API access:** marked Optional, with a switch (on). Turning it on shows:
  - Documentation link (URL);
  - API credential instructions (textarea).
- NOTE: "Open question: confirm supported verification and API access options."

#### Step 4: Submissions & judging (`CREATE EVENT-2.png`)

- **Submission requirements:** checkbox tiles for Project description, Demo link, Repository link, Video link and Extra file, plus **+ Add custom field**. Also a **Submission deadline*** field, which repeats the "Submissions" deadline from step 1.
- **Judging criteria** ("Scores are calculated from the maximum score and weight."): one row per criterion, each with a name, description, max score, weight and a delete icon. The table has no column headings.

  | Criterion   | Description                   | Max score | Weight |
  | ----------- | ----------------------------- | --------- | ------ |
  | Impact      | How valuable is the solution? | 10        | 40%    |
  | Execution   | How well is it built?         | 10        | 35%    |
  | Originality | How novel is the approach?    | 10        | 25%    |

  Plus **+ Add criteria**.

- **Judges:** a checkbox list of people with Judge access. Maya Thompson (Active) is checked; Daniel Kim (Invited) is not. Plus **+ Invite judge by email**.

#### Step 5: Review & publish, blocked (`CREATE EVENT-4.png`)

- **"Ready to publish?"** checklist:
  - three green checks;
  - one amber row, "Assign at least one judge", with an **Assign judge** link.
- **"Setup summary"**, one row per step, each with an **Edit** link:
  - Event details: AI for Customer Care · Sep 16 – Oct 18, 2025
  - Participation: Manual review · Teams of up to 4
  - Optional modules: Developer documentation enabled
  - Submissions & judging: 3 required items · 3 criteria · 1 judge
- **Publish event** is disabled, with the caption "Complete all required items to publish."
- NOTE: "Open question: what can organizers change after publishing?"

#### Step 5: Publish enabled (`CREATE EVENT-5.png` = `CREATE EVENT-6.png`)

- The two files are byte-identical (MD5 `07f26da3742345120c4533d38a377630`).
- The only change from `-4` is that **Publish event** is enabled. The "Has errors" state and the judge warning are still shown, which contradicts it.

#### Success (`CREATE EVENT-7.png`)

- "Your event is live", with a link field (`hackathonhub.com/northstar/ai-customer-care`) and a **Copy** button.
- An event summary card: Published chip, Event dates, and "Apply by Sep 12".
- Buttons: **Back to events** and **Go to event overview**.

### `ORGANIZER ACCESS.png` (route [INFER] `/organizer-access`)

- Title "Organizer access", subtitle "Invite and manage access to this workspace.", **+ Invite person** button.
- NOTE: "Exact role permissions to be confirmed."
- Table columns: Person (avatar, name, email) | Role | Status | "…" menu.
- Rows:
  - Alex Morgan, Administrator, Active
  - Priya Shah, Organizer, Active
  - Daniel Kim, Judge, Invited
  - Maya Thompson, Judge, Active
  - The last three rows repeat earlier people.
- Missing: search and filters, pagination, empty and loading states, and the contents of the "…" menu.

### `INVITE A PERSON.png` (modal)

- Title "Invite a person", with "They'll receive an email invitation to join the Northstar Labs workspace."
- Fields:
  - Email address* (placeholder "name@company.com");
  - Role* (select, defaulting to Organizer).
- Buttons: **Cancel** and **Send invitation**.
- Missing: validation, a success state and duplicate-email handling.

### `REMOVE ACCESS.png` (confirmation modal)

- "Remove this person?" with the text "They will lose access to the workspace and any assigned events. You can invite them again later."
- Buttons: **Cancel** and **Remove person** (destructive).
- The dialog does not name the person being removed.

## 4. Flows

1. **Create event:** steps 1 to 5 → success screen → Back to events or Go to event overview.
   - Drafts save automatically.
   - **Save and exit** is available at any step.
   - Publishing is blocked until every required item is done.
2. **Resume draft:** **Continue setup** on a Draft row reopens the wizard [INFER].
3. **Invite:**
   1. Organizer access or the dashboard quick action.
   2. The invite modal.
   3. The person appears as Invited.
   4. They become Active once they accept [INFER].
4. **Remove access:** the row's "…" menu → the confirmation modal → **Remove person**.
5. **Invite a judge from the wizard:** step 4's **+ Invite judge by email** [INFER: opens the invite modal with the role set to Judge].
6. **Attention items:** the dashboard's **Review applicants** button → the event's Applicants tab.

## 5. Data model implied

- **Company / Workspace:** name, slug ("northstar"), branding.
- **Member:** name, email, role (`Organizer` | `Judge`), status (`Active` | `Invited`).
- **Invitation:** email, role. [INFER] token and expiry.
- **Event:**
  - name, slug and description;
  - status (`Draft` | `Published` | `Ongoing` | `Completed`);
  - start and end dates;
  - format ("Online"; the other options are unknown);
  - deadlines: applications, submissions and results;
  - logo and brand colour;
  - public URL;
  - a state for each setup step, and a last-saved time.
- **Track:** name, description.
- **ApplicationQuestion:** text, required. [INFER] type and order.
- **EligibilityRule:** either a preset key or a custom label, plus enabled.
- **ParticipationSettings:** manualReview, allowTeams, maxTeamSize, participantInvitations.
- **OptionalModules:** identityVerification; developerDocs (enabled, docUrl, apiCredentialInstructions).
- **SubmissionRequirement:** either a preset key or a custom field, plus required.
- **JudgingCriterion:** name, description, maxScore, weight (%). The weights should total 100.
- **EventJudge:** links an event to a user.

## 6. Reusable components and shadcn equivalents

Components already in `app/shadcn/ui/`:

| UI element                             | Component              |
| -------------------------------------- | ---------------------- |
| App shell and navigation               | `sidebar`              |
| Tables (events, recent events, people) | `table`                |
| Invite and remove modals               | `dialog`               |
| Role and status selects                | `select`               |
| Text fields                            | `input`                |
| Date pickers                           | `calendar` + `popover` |
| Icon hints                             | `tooltip`              |
| Status chips                           | `badge` (needs adding) |

Components that need adding: `badge`, `card`, `textarea`, `checkbox`, `switch`, `alert`, `dropdown-menu`, `avatar`, `breadcrumb` and `alert-dialog`.

Custom pieces to build:

- the vertical stepper;
- the autosave indicator;
- the number stepper;
- the colour picker;
- the logo dropzone;
- the live event-preview card;
- the copy-link field.

## 7. Differences from the Organizer folder

**There are none.** Every Organizer PNG is visually identical to the Admin PNG of the same name, and the product owner confirmed they are the same role, named **Organizer**.

## 8. Issues, gaps and open questions

### Permissions

- Resolved: there is one management role, **Organizer**, which can do everything in these screens. The "Administrator" label in the mockups should read "Organizer".
- Still open: whether an Organizer can remove themselves or the last Organizer in a workspace.

### Files

- `CREATE EVENT-5.png` and `-6.png` are byte-identical. One of them was probably meant to show another state, such as a confirm-publish dialog or a publishing state.
- The wizard filenames are out of step order.
- `DASHBOARD ORGANIZER.png` is the (Organizer) dashboard; the name is fine.
- `COMPANY SETTINGS.png` is a copy of Events.
- "Organizer access" also lists Judges. "People" or "Team access" would describe it better.

### Logic and flow

These are about logic and flow, not placeholder values:

- **One submissions deadline, asked for twice.** Step 1 (Key deadlines → Submissions) and step 4 (Submission deadline) set the same value. Store it once and show it in both places.
- **"Apply by" = the Applications deadline** from step 1. The preview and success page show it under that name.
- **"Format" has no input.** The preview shows "Format: Online", but no step sets it. It needs a field, or it should be dropped from the preview.
- **Status vs phase.** An event has a lifecycle status (Draft → Published → Ongoing → Completed) and, separately, a phase worked out from its deadlines ("Applications open", "Submissions open", judging, results). The workspace badge and "Current stage" card show the phase; the events list shows the status.
- **Publish gate.** Step 5's checklist drives both the stepper's "Has errors" state and the Publish button. Publish becomes enabled only when every required item is done (`-4` is the blocked state, `-5`/`-6` the unblocked one). **Assign judge** and each **Edit** link jump back to the matching step.
- **Judge selection.** Invited judges who haven't accepted yet are selectable in step 4, so assignment can happen before acceptance.
- **Dashboard figures are derived:** event count, organizer and judge counts, pending invitations and "applications waiting for review" per event.

### Flow details to assume

Assumed when building:

- **Back** works from step 2 onwards (the mockups show it disabled on every step).
- On step 5, **Publish event** replaces **Continue**.
- When **Allow teams** is off, the team size and participant invitation controls are hidden.
- Judging weights must total 100%.
- **Save and exit** returns to Events with the draft kept; **Continue setup** reopens the draft at its last step.

### Missing screens

- Login, forgot password, accepting an invitation, the account menu and logout.
- Edit event (including after publishing), delete, archive, duplicate and unpublish.
- A real Company settings page.
- Changing a member's role, and resending or revoking an invitation.
- The public event page and its application form.
- Responsive layouts for small screens.

### Open questions

- What happens to a removed judge's scores?
- Which roles can invite which other roles? What options does the Role select offer?
- Can an invited judge who hasn't accepted yet be assigned to an event?
- Is format limited to "Online"?
- Is "Ongoing" set by the dates or changed manually?

### Accessibility

- Required fields are marked only with a red asterisk.
- Grey helper text, placeholder text and stepper subtitles are small (about 11–12px) and low in contrast.
- Icon-only buttons ("…", trash, X, ?) need accessible names.
- Modals need focus handling.
- The date inputs have no format hint.
