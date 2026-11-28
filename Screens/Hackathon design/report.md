# Hackathon design (per-event workspace): analysis report

> **Decisions from the product owner (applied to this report):**
>
> - Admin and Organizer are one role, called **Organizer**. There is no separate Administrator role. The roles are **Organizer** and **Judge** (plus participants).
> - Placeholder values in the mockups (names, counts, dates, duplicate rows) are not issues. This report covers the logic and flow the screens represent.
> - Loading, empty and error states, form validation and success toasts are assumed everywhere, so they aren't listed as gaps.

Folder: `Screens/Hackathon design` (11 PNGs).

- **[SEEN]** marks what is visible in the image.
- **[INFER]** marks an inference.
- Lead review: the key claims were checked against the images.

## 1. Summary

- **What it is:** the management workspace for a single event, "AI for Customer Care" (Sep 16 – Oct 18, 2025).
- **Tabs:** Overview, Applicants, Teams, Submissions, Judging, Results, Settings.
  - Designed: **Overview, Applicants, Teams and Submissions.**
  - Not designed: **Judging, Results and Settings.**
- **Who uses it:** the **Organizer** (drawn as "Administrator" in the mockups).
- **How you get here:** [INFER] through the **Manage →** link on the events list. Draft rows say "Continue setup" instead, which reopens the create-event wizard.
- **Judges:** [INFER] judges don't use this workspace. They connect to it only through **Assign judges** (`SUBMISSIONS-1.png`) and the Judging tab. Their own view is the "My assignments" page (see `../Judge/report.md`).
- **Participants:** they appear only as data. The public event page ("View event page", "Copy link") is not designed.

## 2. Navigation and layout [SEEN, same on all 11 screens]

- **Sidebar:**
  - Items: **Events** (active), **Company settings**, **Organizer access**. There is **no Dashboard item**, unlike the Events screens.
  - Footer: "Alex Morgan / Administrator".
- **Top bar:**
  - Breadcrumb "Identiko > Events / AI for Customer care". It is a single crumb with a slash inside it, and "care" is lowercase.
  - Right side: an "Administrator" dropdown, a help (?) icon and the avatar.
- **Event header card:**
  - "< All events" back link.
  - Title, with an **"Applications open"** badge.
  - Date range.
  - **View event page** button (opens externally).
- **Tabs:** underline style, with no count badges.
- **Overlays:**
  - Right-side panels: the applicant panel is about 660px wide, the team panel about 580px.
  - A centred modal of about 480px for rejecting an applicant.
  - The submission detail is a full page, with "< Back to submissions" and the Submissions tab still active.

## 3. Screen by screen

### `OVERVIEW.png` (route [INFER] `/events/:id`)

- **"Needs your attention"** card, with three rows. Each row has an outline button:
  - "12 applications waiting for review" → **Review now**
  - "Submission deadline in 3 days" → **View submissions**
  - "2 teams have missing members" → **View teams**
- **"Key deadlines"** card ("The event is currently in submissions."), with a 4-point timeline. The current point is highlighted.

  | Milestone                     | Date   |
  | ----------------------------- | ------ |
  | Applications close            | Sep 12 |
  | **Submissions due** (current) | Oct 12 |
  | Judging ends                  | Oct 16 |
  | Results announced             | Oct 18 |

- **"Event page"** card: a truncated URL (`hackathonhub.com/northst…`) and a **Copy link** button.
- **"CURRENT STAGE"** card: "Submissions open", "Closes Oct 12 at 5:00 PM".

### `APPLICANTS.png` (route [INFER] `/events/:id/applicants`)

- **Toolbar:**
  - Search ("Search name or email").
  - A segmented filter: All / Pending / Approved / Rejected.
  - A **"PREVIEW Live / Loading / Empty / Error"** switch. This is a prototype control: **do not implement it**. It does show that these four states are intended.
- **Table columns:** checkbox | Applicant (name and email) | Applied | Eligibility | Status | Team | chevron.

  | Applicant     | Applied      | Eligibility  | Status   | Team          |
  | ------------- | ------------ | ------------ | -------- | ------------- |
  | Jamie Chen    | Sep 4, 2025  | Meets        | Pending  | No team       |
  | Omar Williams | Sep 3, 2025  | Needs review | Pending  | Signal Studio |
  | Leila Haddad  | Sep 2, 2025  | Meets        | Approved | CareCraft     |
  | Noah Patel    | Sep 1, 2025  | Meets        | Approved | Signal Studio |
  | Sofia Martins | Aug 31, 2025 | Needs review | Rejected | No team       |

- **Badge colours:**
  - Eligibility: Meets is green, Needs review is amber.
  - Status: Pending is amber, Approved is green, Rejected is grey.
- **Footer:** "Showing X of Y applicants", Previous, "Page N of M", Next.
- **Missing:** the checkboxes exist but there are no bulk actions. There is no sorting and no export.

### `APPLICANTS-1.png` (applicant panel, Pending)

- **Header:** avatar, name, email and a close button.
- **Summary strip:** Applied | Status | Team (shown as a link).
- **"Application answers":** each question with its answer.
- **"Eligibility checklist":** "At least 18 years old", "Located in an eligible country" and "Agreed to event terms". Only the all-passing state is shown.
- **"Decision history":** "Application submitted · Sep 4, 2025 · Applicant".
- **Sticky footer:** "Choose a decision for this application." with **Reject** and **Approve** buttons.

### `APPLICANTS-2.png` (applicant panel, Approved: Leila Haddad)

The same panel for an applicant who has already been **approved** (status Approved, team CareCraft). Its placeholder identity data is copied from the Pending example and can be ignored.

The flow problem: it still offers **Reject** and **Approve** and the prompt "Choose a decision for this application.", and the decision history has no "Approved" entry. A decided applicant needs its own footer (see section 7).

### `APPLICANTS-3.png` and `REJECT APPLICANT.png` (reject modal)

- **Modal:** "Reject application?", with "{Name} will be marked as rejected. Applicant will be notified."
- **Field:** "Reason (optional)" textarea, placeholder "Add a short reason for the decision".
- **Buttons:** Cancel and **Reject application** (red).
- **NOTE:** "Notification rules to be confirmed."
- `APPLICANTS-3.png` shows the modal opened from an approved applicant, so rejecting after approval appears to be possible.

### `TEAMS.png` (route [INFER] `/events/:id/teams`)

- **Info banner:** "Minimum team size: 2 · Maximum team size: 4 · Participant invitations enabled".
- **Table columns:** Team | Members | Team status | Submission | chevron.

  | Team           | Members | Team status     | Submission           |
  | -------------- | ------- | --------------- | -------------------- |
  | Signal Studio  | 3 / 4   | Complete        | Submitted            |
  | CareCraft      | 2 / 4   | Complete        | Draft                |
  | Support Sprint | 1 / 4   | Incomplete      | Not started          |
  | Agent Ally     | 4 / 4   | Needs attention | Missing requirements |

- **Missing:** search, filters, pagination, and loading, empty and error states.

### `TEAMS-1.png` (team panel: Signal Studio, Complete)

- **Header:** Complete badge, team name, "3 / 4 members".
- **Members** (name, role, status):
  - Omar Williams: Team owner, Joined
  - Noah Patel: Member, Joined
  - Anika Roy: Member, Invitation pending
- **"Project submission"** card with a Submitted badge.
- **NOTE:** "Admin actions to be confirmed."
- **Manage team** button, disabled.

### `TEAMS-2.png` (team panel: Support Sprint, Incomplete)

- Amber callout: "Team needs attention: Team has 1 member; the event minimum is 2."
- One member, Omar Williams (Team owner).
- Project submission: Not started.
- **Manage team** button, disabled.

### `SUBMISSIONS.png` (route [INFER] `/events/:id/submissions`)

- **Dark banner:** "Submission deadline in 3 days · Oct 12, 2025 at 5:00 PM UTC", with a countdown showing "03 : 08 : 24".
- **Filters:** "All statuses" and "All tracks". There is no search.
- **Table columns:** Team / project | Track | Submitted | Status | Requirements | chevron.

  | Team / project                    | Track             | Submitted       | Status      | Requirements |
  | --------------------------------- | ----------------- | --------------- | ----------- | ------------ |
  | Signal Studio / Relay             | Agent assistance  | Oct 10, 3:42 PM | Submitted   | 4 / 4        |
  | CareCraft / Care Compass          | Customer insights | Not submitted   | Draft       | 3 / 4        |
  | Support Sprint / Untitled project | Agent assistance  | Not submitted   | Not started | 0 / 4        |
  | Agent Ally / Answer Flow          | Customer insights | Oct 12, 5:14 PM | Late        | 3 / 4        |

### `SUBMISSIONS-1.png` (submission detail, route [INFER] `/events/:id/submissions/:submissionId`)

- **Main card:**
  - "Relay", "Submitted by Signal Studio", Submitted badge.
  - Project description.
  - Project links shown as tiles: Live demo, Repository, Demo video.
- **"Requirements"** card: four items, all marked "Met".
- **Buttons:** **Assign judges** (primary, enabled) and **Release scores** (disabled, with no reason given).
- **Not shown:** track, submission time, team members, assigned judges, scores, and the Assign judges dialog.

## 4. Flows and status lifecycles

### Applicant review

1. Overview **Review now** → Applicants tab. [INFER] Probably filtered to Pending.
2. Search or filter, then open a row in the side panel.
3. **Reject:** confirmation modal with an optional reason. The applicant is notified; the notification rules are still to be confirmed.
4. **Approve:** only the button is designed. There is no confirmation, toast or notification.

**Applicant status:** Pending → Approved, or Pending → Rejected. Reversing a decision is not shown.

**Eligibility** is a separate attribute: Meets or Needs review.

### Teams

- The list compares each team's size with the event's team rules.
- The side panel shows the team's members and its submission.
- **Manage team** is disabled ("Admin actions to be confirmed").
- **Team status:** Complete, Incomplete or Needs attention.
  - [INFER] Complete means the size is within the limits.
  - [INFER] Incomplete means it is below the minimum.
  - The rule for Needs attention is never explained.
- **Member role:** Team owner or Member.
- **Member status:** Joined or Invitation pending.

### Submissions

1. Overview **View submissions** → filter → open the detail page.
2. **Assign judges** (dialog not designed).
3. Judges score (Judge workspace).
4. **Release scores** → Results tab (not designed).

**Submission status:** Not started, Draft, Submitted or Late.

- The Teams tab uses a different label for the same thing: "Missing requirements".
- [INFER] Late means submitted after the deadline. Answer Flow was submitted at 5:14 PM against a 5:00 PM deadline.

### Event

- **Status in the events list:** Draft, Published or Ongoing.
- **Phase badge in this workspace:** "Applications open" / "Submissions open".
- **Timeline:** Applications close → Submissions due → Judging ends → Results announced.

## 5. Data model implied [INFER]

- **Event:**
  - id, name, startDate, endDate.
  - status (`Draft` | `Published` | `Ongoing`), plus a derived **stage**.
  - publicUrl/slug.
  - deadlines: applicationsCloseAt, submissionsDueAt (Oct 12 17:00 UTC), judgingEndsAt, resultsAt.
  - teamRules: minSize 2, maxSize 4, invitationsEnabled.
  - tracks[] ("Agent assistance", "Customer insights").
  - questions[], eligibilityCriteria[], submissionRequirements[] (4).
- **Applicant:**
  - id, eventId, userId, name, email, appliedAt.
  - status (`Pending` | `Approved` | `Rejected`).
  - eligibility (`Meets` | `Needs review`), with checklist[]{label, passed}.
  - answers[]{question, answer}.
  - teamId?.
  - decisionHistory[]{action, at, actor, reason?}.
- **Team:**
  - id, eventId, name, ownerId.
  - status (`Complete` | `Incomplete` | `Needs attention`), probably derived.
  - members[], submissionId?.
- **TeamMember:** userId, name, role (`Team owner` | `Member`), status (`Joined` | `Invitation pending`).
- **Submission:**
  - id, eventId, teamId, projectName, track.
  - status (`Not started` | `Draft` | `Submitted` | `Late`).
  - submittedAt, description.
  - liveDemoUrl, repositoryUrl, demoVideoUrl.
  - requirements[]{label, met}.
  - judgeAssignments[], scoresReleased.

## 6. Reusable components and shadcn equivalents

Components already in `app/shadcn/ui/`:

| UI element                                                   | Component  |
| ------------------------------------------------------------ | ---------- |
| App shell and navigation                                     | `sidebar`  |
| Tables (applicants, teams, submissions)                      | `table`    |
| Applicant and team detail panels (right side, sticky footer) | `sheet`    |
| Reject modal                                                 | `dialog`   |
| Status and track filters                                     | `select`   |
| Search and copy-link fields                                  | `input`    |
| Loading states                                               | `skeleton` |
| Explaining disabled buttons                                  | `tooltip`  |

Components that need adding:

| UI element                       | Component      |
| -------------------------------- | -------------- |
| Event tabs (driven by the route) | `tabs`         |
| Status chips                     | `badge`        |
| Segmented status filter          | `toggle-group` |
| Row selection                    | `checkbox`     |
| Reject reason                    | `textarea`     |
| Info and warning banners         | `alert`        |
| Cards                            | `card`         |
| Avatars                          | `avatar`       |
| Breadcrumb                       | `breadcrumb`   |
| Pagination                       | `pagination`   |

Custom pieces to build:

- the event header;
- the deadline timeline;
- the countdown banner;
- the attention list;
- the eligibility checklist;
- the decision-history timeline;
- the link tiles;
- the copy-link field (with a `react-hot-toast` confirmation).

## 7. Issues, gaps and open questions

### Logic and flow issues

These are about the logic and flow the screens represent:

1. **Decided applicants.** An approved applicant is still offered Approve and Reject, and the history doesn't record the decision. Decide whether a decision can be changed. If it can, the footer should offer only the opposite action (for example "Change to rejected"); if not, show the decision read-only. Every decision should add a history entry with who made it, when, and the reason.
2. **Teams before approval.** A _Pending_ applicant is a _Team owner_, and of two teams. Decide whether applicants can create or join teams before approval, and whether one person can be on more than one team per event.
3. **Team size with pending invites.** "3 / 4 members" counts a pending invitation. Decide whether pending invites count towards the size and the minimum.
4. **"Needs attention" has no rule.** Agent Ally is 4 / 4 but needs attention, presumably because its submission is missing requirements. Define the team status as derived from size _and_ submission state.
5. **Two vocabularies for one submission.** The Teams tab says "Missing requirements" where the Submissions tab says "Late". Use one submission status (Not started, Draft, Submitted, Late) and show requirement completeness (3 / 4) separately.
6. **Event status vs phase.** The badge ("Applications open") and the Overview's "Current stage" ("Submissions open") should be the same derived phase, worked out from the deadlines. The events list shows the lifecycle status instead (Draft, Published, Ongoing, Completed).
7. **Attention items are derived.** Each "Needs your attention" row comes from data: pending applications, the next deadline, and teams below the minimum. Each one links to its tab, pre-filtered.
8. **Release scores gate.** It's disabled with no reason. [INFER] It should enable once judging ends, or once every assigned judge has scored.
9. **Navigation.** The workspace sidebar has no Dashboard item, while the Events screens do. Use the same navigation everywhere.
10. **Not to be built:** the PREVIEW switch and the yellow NOTE banners.

### Missing screens and features

- The **Judging**, **Results** and **Settings** tabs.
- The **Assign judges** dialog, and the **Release scores** confirmation, including what has to happen before it is enabled.
- **Manage team** actions:
  - add or remove a member;
  - transfer ownership;
  - resend an invite;
  - disband the team.
- Bulk actions on applicants, and CSV export.
- Announcements or messages to participants.
- Placing approved applicants who have no team.
- Undoing or reopening a decision.
- Internal notes on applications.
- Search, sorting and pagination on the Teams and Submissions tabs.
- Handling late submissions: accept, reject or disqualify.
- Participant-facing screens:
  - the public event page;
  - the application form;
  - creating or joining a team;
  - submitting a project.

### Permissions (undefined)

- Resolved: the Organizer can do everything in this workspace.
- Still open: whether Organizers see every event in the workspace or only the ones they're assigned to.
- It isn't specified whether Judges can see applicants or teams.

### Accessibility

- Small badges (about 11–12px) that rely on colour. Amber-on-amber and grey-on-grey need a contrast check.
- Clickable rows marked only by a small chevron; checkboxes without labels.
- Panels and modals need focus trapping, Esc to close and focus returned afterwards. A modal opened over a panel needs correct stacking.
- Tabs and the segmented filter need proper roles and a selected state.
- The countdown needs a text equivalent.
- Disabled buttons should say why they are disabled.
- Icon-only buttons need accessible names.

### Open questions

1. Is the workspace available for Draft events (before publishing), or only through **Manage** once published?
2. Is the 7-tab bar the same for every role and every event state?
3. What does "Needs review" mean, and can an admin approve an applicant with it?
4. Does approving ask for confirmation, send a notification, or allow reversal?
5. Can admins place applicants into teams?
6. Does a team have to be Complete before it can submit?
7. How are late submissions treated?
8. How are time zones handled across deadlines?
