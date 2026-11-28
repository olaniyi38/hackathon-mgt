# Admin (Organizer role) implementation plan

Source designs: `Screens/Admin/*.png` (1440px wide). Analysis: `Screens/Admin/report.md`. Tracker: `Screens/implementation-plan.md`.

Read `AGENTS.md` before starting and follow it throughout:

- CSS modules for styling, with colours only through `var(--…)`.
- JSDoc on non-component functions.
- Promise chains, not async/await.
- `useFormFields` for forms.
- No magic strings: use named constants.

## Ground rules for every screen

- **Pixel-perfect at 1440px.**
  - Open the matching PNG with the Read tool and match it: spacing, font size and weight, colour, radius, border and icon size.
  - The token table in step 2 is the starting point. Calibrate against the PNG.
- **Breakpoints:**
  - **1024px and wider (desktop):** the design as drawn. Content stretches fluidly between 1024 and 1440.
  - **Below 1024px:**
    - the sidebar is hidden;
    - the header shows a menu button that opens the sidebar in a left `Sheet`;
    - page padding is 24px.
  - **Below 640px (mobile):**
    - page padding is 16px;
    - page titles drop from 26px to 22px, and card titles from 20px to 17px;
    - card padding is 16px;
    - tables become stacked cards showing the key fields only;
    - dialogs are full width minus 32px;
    - the help icon is hidden;
    - the role select shows only the role name;
    - the wizard uses its compact layout (step 14).
- **Standard states everywhere:**
  - loading (`Skeleton` blocks shaped like the content);
  - empty (`EmptyState`);
  - error (an inline error with a Retry button that calls `refetch`);
  - inline form validation (red helper text under the field, `aria-invalid`);
  - a success toast via `react-hot-toast` after every mutation.
- **Not to be built:** the yellow "NOTE …" banners in the PNGs. They are design notes.
- **Role naming:** the PNGs say "Administrator". The product role is **Organizer**. Roles are `organizer` and `judge`.
- **Placeholder data:** PNG values are placeholders. Seed realistic data (step 5); don't copy duplicate rows.

# Steps

1. **Restructure route folders and update AGENTS.md**
   - **Files:**
     - delete `app/routes/admin/.gitkeep` and `app/routes/participants/.gitkeep`;
     - create `app/routes/organizer/.gitkeep` and `app/routes/judge/.gitkeep`;
     - modify `AGENTS.md`.
   - **Symbols:** AGENTS.md sections "Repository Shape" and "Libraries".
   - **Changes:**
     - In "Repository Shape", state that route folders are grouped by role in `organizer/`, `judge/` and `shared/`.
     - Describe `app/services/` as typed mock services backed by `app/services/mockStore/`. Each service returns a Promise, so a real API can replace the body later without touching callers.
     - Describe `app/features/<domain>/` as the home of domain types and pure logic, with tests beside them.
     - Add a line saying staff roles are `organizer` and `judge`.
   - **Expected outcome:** `app/routes/` contains `organizer/`, `judge/` and `shared/`, and AGENTS.md describes this layout.
   - **Validation:** `ls app/routes` shows `judge organizer shared`.
   - **Depends on:** None.

2. **Design tokens and fonts**
   - **Files:** modify `app/app.css` and `index.html`.
   - **Symbols:** `:root` custom properties, the `h1…h6` rule and `@theme` in `app/app.css`; the `<head>` font links and the `#root` class in `index.html`.
   - **Changes:**
     - In `index.html`:
       - remove the Google Fonts `<link>` tags for Geist and Plus Jakarta Sans;
       - change `#root`'s class from `font-secondary` to `font-sans`;
       - set `<title>` to `Identiko`.
     - In `app/app.css`:
       - remove the `h1…h6 { font-family: "Geist" }` rule, so every element uses Inter Variable (`@fontsource-variable/inter` is already imported);
       - set `--identiko-primary` to `#0f2557` and `--identiko-sidebar-background` to `#0f2557`;
       - add the tokens below to `:root`.

     | Token                   | Value     | Purpose                                                         |
     | ----------------------- | --------- | --------------------------------------------------------------- |
     | `--navy-900`            | `#0f2557` | sidebar background, primary buttons, headings                   |
     | `--blue-600`            | `#1a4cdb` | active nav pill, links, switches, checkboxes                    |
     | `--blue-50`             | `#eaf0ff` | active step background, avatar background, blue pill background |
     | `--blue-200`            | `#c9d6fb` | outline-button border, preview card border                      |
     | `--page-bg`             | `#f5f7fa` | page background                                                 |
     | `--surface`             | `#ffffff` | cards and header                                                |
     | `--border-subtle`       | `#e6e8ec` | card and header borders                                         |
     | `--border-input`        | `#d9dde3` | input borders                                                   |
     | `--table-head-bg`       | `#f9fafb` | table header row                                                |
     | `--text-heading`        | `#0f2557` | headings                                                        |
     | `--text-body`           | `#1f2937` | body text                                                       |
     | `--text-muted`          | `#6b7280` | subtitles, helper text, table headers                           |
     | `--text-disabled`       | `#9ca3af` | disabled text                                                   |
     | `--pill-neutral-bg`     | `#f3f4f6` | Draft and Completed pill background                             |
     | `--pill-neutral-text`   | `#4b5563` | Draft and Completed pill text                                   |
     | `--pill-success-bg`     | `#eaf8f0` | Published and Active pill background                            |
     | `--pill-success-text`   | `#15803d` | Published and Active pill text                                  |
     | `--pill-info-bg`        | `#eaf0ff` | Ongoing pill background                                         |
     | `--pill-info-text`      | `#1a4cdb` | Ongoing pill text                                               |
     | `--pill-warning-bg`     | `#fff7e6` | Invited pill background                                         |
     | `--pill-warning-text`   | `#b45309` | Invited pill text                                               |
     | `--pill-warning-border` | `#fde2a8` | Invited pill border                                             |
     | `--danger-600`          | `#b42318` | destructive button                                              |
     | `--danger-50`           | `#fee4e2` | destructive icon circle                                         |
     | `--success-dot`         | `#16a34a` | autosave dot, success check                                     |
     | `--warning-bg`          | `#fff8eb` | publish checklist warning row                                   |
     | `--warning-border`      | `#fde2a8` | publish checklist warning row                                   |
     | `--sidebar-width`       | `240px`   | sidebar                                                         |
     | `--header-height`       | `72px`    | header                                                          |
     | `--radius-card`         | `12px`    | cards                                                           |
     | `--radius-control`      | `8px`     | buttons and inputs                                              |

   - **Expected outcome:** all text renders in Inter, and the tokens are available everywhere.
   - **Validation:** `npm run build` passes, and DevTools shows Inter as the computed font on `h1` and `body`.
   - **Depends on:** None.

3. **Add shadcn components**
   - **Files:** create, through the CLI:
     - `app/shadcn/ui/badge.tsx`
     - `app/shadcn/ui/card.tsx`
     - `app/shadcn/ui/textarea.tsx`
     - `app/shadcn/ui/checkbox.tsx`
     - `app/shadcn/ui/switch.tsx`
     - `app/shadcn/ui/dropdown-menu.tsx`
     - `app/shadcn/ui/avatar.tsx`
     - `app/shadcn/ui/alert-dialog.tsx`
   - **Symbols:** the components those files export.
   - **Changes:**
     - Run `npx shadcn@latest add badge card textarea checkbox switch dropdown-menu avatar alert-dialog --yes` from the project root. `components.json` already points `ui` to `~/shadcn/ui` with the `base-nova` style.
     - If the CLI rewrites `:root` or `.dark` variables in `app/app.css`, restore the step 2 token values and keep only any new `@import` it added.
     - Don't change the existing `ui` files.
   - **Expected outcome:** all eight files exist and import from `@base-ui/react`.
   - **Validation:** `npm run typecheck` passes, and `git diff --stat app/app.css` shows no deleted tokens from step 2.
   - **Depends on:** 2.

4. **Domain types and pure logic, with tests**
   - **Files:** create:
     - `app/features/events/types.ts`
     - `app/features/events/status.ts` and `app/features/events/status.test.ts`
     - `app/features/events/setupValidation.ts` and `app/features/events/setupValidation.test.ts`
     - `app/features/events/slug.ts` and `app/features/events/slug.test.ts`
     - `app/features/people/types.ts`
     - `app/features/people/permissions.ts` and `app/features/people/permissions.test.ts`
   - **Symbols and changes, by file:**
     - **`events/types.ts`** exports:
       - `EventStatus` = `"draft" | "published" | "ongoing" | "completed"`.
       - `EventFormat` = `"online" | "in_person" | "hybrid"`.
       - `SetupStepId` = `"details" | "participation" | "modules" | "submissions" | "review"`.
       - `SetupStepState` = `"not_started" | "in_progress" | "complete" | "has_errors"`.
       - `Track` {id, name, description}.
       - `ApplicationQuestion` {id, text, required}.
       - `EligibilityRule` {id, label, enabled, isCustom}.
       - `SubmissionRequirement` {id, label, enabled, isCustom}.
       - `JudgingCriterion` {id, name, description, maxScore, weight}. `weight` is a whole-number percent.
       - `EventDeadlines` {applications, submissions, judging, results}. Each is an ISO date string or `null`.
       - `HackathonEvent`:
         - id, slug, name, description;
         - startDate, endDate (ISO date strings or `null`);
         - format, deadlines, tracks;
         - logoDataUrl (string or `null`), brandColor (hex);
         - questions, eligibility;
         - manualReview, allowTeams, minTeamSize, maxTeamSize, participantInvitations;
         - identityVerification, developerDocs {enabled, docUrl, credentialInstructions};
         - requirements, criteria;
         - judgeIds (member ids);
         - visitedSteps (`SetupStepId[]`), lastStep (`SetupStepId`);
         - publishedAt (ISO or `null`);
         - createdAt, updatedAt (ISO).
       - `SETUP_STEPS`: an ordered constant array of {id, label, title, path}. The rows are:

         | id            | label                 | title                 | path            |
         | ------------- | --------------------- | --------------------- | --------------- |
         | details       | Event details         | Event details         | `details`       |
         | participation | Participation         | Participation         | `participation` |
         | modules       | Optional modules      | Optional modules      | `modules`       |
         | submissions   | Submissions & judging | Submissions & judging | `submissions`   |
         | review        | Review & publish      | Review & publish      | `review`        |

         The step 4 page title uses "Submissions & judging", matching the stepper.
     - **`status.ts`** exports `getEventStatus(event, now)`:
       - no `publishedAt` → `draft`;
       - `now` before `startDate` → `published`;
       - `now` between start and end, inclusive of the end day → `ongoing`;
       - after `endDate` → `completed`.

       It also exports `EVENT_STATUS_LABELS` (Draft / Published / Ongoing / Completed).

     - **`setupValidation.ts`** exports:
       - `validateDetails(event)`, `validateParticipation(event)`, `validateModules(event)` and `validateSubmissions(event)`. Each returns `Record<string, string>` of field key → error message, empty when valid.
       - `getSetupStepStates(event, currentStep)` returns `Record<SetupStepId, SetupStepState>`. The rules:
         - the current step is `in_progress`, unless it is `review` and the event has blocking items, in which case it is `has_errors`;
         - any other visited step is `complete` when it has no errors, and `has_errors` when it does;
         - unvisited steps are `not_started`;
         - review is `complete` only after it has been visited and has no blocking items.
       - `getPublishChecklist(event)` returns an ordered list of {id, label, done, fixStep}:
         - "Event name, dates and description" (from `validateDetails`);
         - "Participation and team rules" (from `validateParticipation`);
         - "Submission requirements and deadline" (from `validateSubmissions`, ignoring judge and criteria errors);
         - "Judging criteria total 100%";
         - "Assign at least one judge" (`judgeIds.length > 0`).

         `canPublish(event)` is true when every item is done and `validateModules` is empty.

       The rules:

       | Area          | Rule                                                                                |
       | ------------- | ----------------------------------------------------------------------------------- |
       | Details       | name required, max 80 characters                                                    |
       | Details       | description required, max 280 characters                                            |
       | Details       | start and end dates required; end on or after start                                 |
       | Details       | all four deadlines required, ordered applications ≤ submissions ≤ judging ≤ results |
       | Details       | applications deadline on or before the end date                                     |
       | Details       | at least one track with a name                                                      |
       | Participation | at least one question with text                                                     |
       | Participation | when `allowTeams`: 1 ≤ min ≤ max ≤ 10                                               |
       | Modules       | when `developerDocs.enabled`: `docUrl` is a valid `https://` URL                    |
       | Submissions   | at least one enabled requirement; every custom requirement has a label              |
       | Submissions   | at least one criterion; every criterion has a name                                  |
       | Submissions   | each `maxScore` is between 1 and 100                                                |
       | Submissions   | weights total exactly 100                                                           |

     - **`slug.ts`** exports `slugify(text)`:
       - lowercases;
       - turns spaces and runs of non-alphanumeric characters into single hyphens;
       - trims hyphens from the ends;
       - limits the result to 60 characters.
     - **`people/types.ts`** exports:
       - `MemberRole` = `"organizer" | "judge"`.
       - `MemberStatus` = `"active" | "invited"`.
       - `Member` {id, name, email, role, status, invitedAt, joinedAt (ISO or `null`)}.
       - `ROLE_LABELS` (Organizer / Judge).
     - **`people/permissions.ts`** exports:
       - `getRemoveBlockReason(member, members, currentUserId)` returns a string or `null`:
         - for your own row: "You can't remove yourself.";
         - for the only active organizer: "A workspace needs at least one active organizer.";
         - otherwise `null`.
       - `getRoleChangeBlockReason(member, members, currentUserId)` uses the same rules when changing an organizer to judge.
   - **Expected outcome:** the logic is independent of React and fully typed.
   - **Validation:** `npm test` passes, covering:
     - **`status.test.ts`:** one case for each of the four statuses, and the end day counting as ongoing.
     - **`setupValidation.test.ts`:**
       - a valid fixture event passes every validator;
       - a missing name produces an error;
       - deadlines out of order produce an error;
       - weights totalling 95 produce an error;
       - no judges means the checklist's judge item is not done and `canPublish` is false;
       - `getSetupStepStates` returns `in_progress` for the current step and `not_started` for unvisited steps;
       - review shows `has_errors` when blocked.
     - **`slug.test.ts`:** "AI for Customer Care" → `ai-for-customer-care`; leading and trailing symbols are trimmed.
     - **`permissions.test.ts`:** your own row is blocked; the last organizer is blocked; another member is allowed.
   - **Depends on:** None.

5. **Mock store with seed data**
   - **Files:** create `app/services/mockStore/seed.ts`, `app/services/mockStore/store.ts` and `app/services/mockStore/types.ts`.
   - **Symbols:**
     - `StoreState` {version, company, members, events, applications, currentUserId};
     - `Company` {id, name, slug, logoDataUrl, brandColor, supportEmail};
     - `ApplicationRecord` {id, eventId, name, email, appliedAt, status: `"pending" | "approved" | "rejected"`};
     - `createSeedState(now)`;
     - `readStore()`, `writeStore(updater)`, `resetStore()`;
     - `STORE_KEY = "hackathon-mgt.store.v1"`, `STORE_VERSION = 1`;
     - `MOCK_LATENCY_MS = 250`;
     - `simulateRequest(fn)`, which resolves `fn()`'s result after `MOCK_LATENCY_MS` and rejects if `fn` throws.
   - **Changes:**
     - `readStore`:
       - parses localStorage;
       - reseeds and saves when the stored value is missing, fails to parse, or has a different `version`;
       - caches in memory.
     - `writeStore` applies the updater, saves, and returns the new state.
     - `resetStore` clears the key and reseeds.
     - **Seed data:**
       - **Company:** "Northstar Labs", slug `northstar`, brandColor `#1A4CDB`, supportEmail `hackathons@northstarlabs.com`.
       - **Members:**

         | Name          | Role      | Status  | Notes             |
         | ------------- | --------- | ------- | ----------------- |
         | Alex Morgan   | organizer | active  | `currentUserId`   |
         | Priya Shah    | organizer | active  | joined 3 days ago |
         | Jordan Lee    | organizer | invited |                   |
         | Maya Thompson | judge     | active  |                   |
         | Daniel Kim    | judge     | invited |                   |
         | Sam Okafor    | judge     | active  |                   |

         Emails are `firstname@northstarlabs.com`.

       - **Events:** dates are relative to `now`, so each status appears. All published events are fully valid, with 3 criteria (Impact 40, Execution 35, Originality 25), Maya as a judge, and 2 tracks ("Agent assistance", "Customer insights").

         | Event                      | State                                               | Dates                        |
         | -------------------------- | --------------------------------------------------- | ---------------------------- |
         | "AI for Customer Care"     | draft, details complete, `lastStep = participation` | starts now+20d, ends now+52d |
         | "Climate Data Challenge"   | published                                           | starts now+10d               |
         | "Future of Finance Sprint" | ongoing                                             | started now−5d, ends now+25d |
         | "Internal Automation Jam"  | completed                                           | ended now−30d                |

       - **Applications:**
         - 12 pending for Climate Data Challenge;
         - 4 pending and 3 approved for Future of Finance Sprint;
         - 2 approved for Internal Automation Jam.
   - **Expected outcome:** the first load seeds the store, a refresh keeps changes, and a reset restores the seed.
   - **Validation:** in the browser, `localStorage["hackathon-mgt.store.v1"]` exists after first load, and an invite survives a reload.
   - **Depends on:** 4.

6. **Services, query keys and hooks**
   - **Files:** create:
     - `app/services/queryKeys.ts`
     - `app/services/events/index.ts`
     - `app/services/people/index.ts`
     - `app/services/company/index.ts`
     - `app/services/dashboard/index.ts`
     - `app/hooks/useEvents.ts`
     - `app/hooks/usePeople.ts`
     - `app/hooks/useCompany.ts`
     - `app/hooks/useDashboard.ts`
     - `app/hooks/useDebouncedCallback.ts`
   - **Symbols:**
     - **`queryKeys`:** `events.list`, `events.detail(id)`, `people.list`, `company.detail`, `dashboard.summary`.
     - **Events service:**
       - `listEvents()` returns `HackathonEvent[]` sorted by `updatedAt`, newest first;
       - `getEvent(id)` rejects with "Event not found" when missing;
       - `createDraftEvent()` creates an event with empty fields, these defaults, and returns it:
         - one empty track;
         - the two default questions "What would you like to build?" and "Tell us about your experience", both required;
         - the four eligibility presets, with the first two enabled;
         - `manualReview` true, `allowTeams` true, `minTeamSize` 2, `maxTeamSize` 4, `participantInvitations` false;
         - `format` online, `brandColor` from the company;
         - the five submission presets (Project description, Demo link and Repository link enabled; Video link and Extra file disabled);
         - the three default criteria;
         - no judges;
         - `visitedSteps` `["details"]`, `lastStep` `details`;
       - `updateEventDraft(id, patch)` merges and sets `updatedAt`;
       - `publishEvent(id)`:
         - rejects with "Complete all required items to publish." when `canPublish` is false;
         - otherwise sets `publishedAt` and a unique slug from `slugify(name)`, adding `-2`, `-3`… on collision.
     - **People service:**
       - `listMembers()`;
       - `inviteMember({email, role})`: lowercases the email and rejects with "This person already has access." when it already exists; otherwise creates an invited member named from the email's local part, capitalised;
       - `resendInvitation(id)`;
       - `changeMemberRole(id, role)`;
       - `removeMember(id)`: also removes the member from every event's `judgeIds`.
       - The last two use the step 4 block reasons and reject with that message.
     - **Company service:** `getCompany()` and `updateCompany(patch)`.
     - **Dashboard service:** `getDashboardSummary()` returns:
       - `totalEvents`;
       - `activeOrganizers` (organizers who are active);
       - `judges` (all judges);
       - `pendingInvitations`;
       - `attention`: up to 3 entries {eventId, eventName, pendingCount}, for non-draft, non-completed events with at least one pending application, sorted by count descending;
       - `recentPeople`: the 3 members with the newest `invitedAt`;
       - `recentEvents`: the 4 events with the newest `updatedAt`.
     - **Hooks:**
       - `useEventsQuery`, `useEventQuery(id)`, `useCreateEvent`, `useUpdateEventDraft`, `usePublishEvent`;
       - `useMembersQuery`, `useInviteMember`, `useResendInvitation`, `useChangeMemberRole`, `useRemoveMember`;
       - `useCompanyQuery`, `useUpdateCompany`;
       - `useDashboardQuery`;
       - `useDebouncedCallback(callback, delayMs)`.
   - **Changes:**
     - All services use `simulateRequest` and promise chains.
     - Every mutation invalidates the queries it affects:
       - events → `events.*` and `dashboard.summary`;
       - people → `people.list`, `dashboard.summary` and `events.*`;
       - company → `company.detail`.
     - `useCreateEvent` navigates to `/events/:id/setup/details` on success.
     - `useUpdateEventDraft` also writes the result into the `events.detail(id)` cache, so the wizard doesn't flicker.
   - **Expected outcome:** the UI reads and writes only through the hooks.
   - **Validation:** `npm run typecheck` passes.
   - **Depends on:** 5.

7. **Session and role guard**
   - **Files:**
     - create `app/context/SessionContext.tsx`;
     - create `app/routes/shared/RequireRole.tsx`;
     - create `app/routes/shared/RoleHome.tsx`.
   - **Symbols:** `SessionProvider`, `useSession`, `RequireRole`, `RoleHome`.
   - **Changes:**
     - **`SessionProvider`:**
       - holds `role: MemberRole`, persisted in localStorage under `hackathon-mgt.role` (default `organizer`);
       - exposes `currentUser` (the member matching `currentUserId` from `useMembersQuery`), `role` and `setRole(role)`;
       - `setRole` navigates to `/` after switching.
     - **`RequireRole`** takes `{role}`:
       - renders `<Outlet />` when the session role matches;
       - otherwise redirects to `/`.
     - **`RoleHome`** redirects organizers to `/dashboard` and judges to `/assignments`.
   - **Expected outcome:** switching role in the header changes which routes are reachable.
   - **Validation:** a manual check (step 8): picking Judge in the role select lands on `/assignments`; visiting `/dashboard` as a judge redirects back.
   - **Depends on:** 6.

8. **App shell, router and placeholders**
   - **Files:**
     - create `app/layouts/AppLayout/index.tsx` and `styles.module.css`;
     - create `app/layouts/AppLayout/navigation.ts`;
     - create `app/layouts/AppLayout/components/Sidebar/index.tsx` and `styles.module.css`;
     - create `app/layouts/AppLayout/components/Header/index.tsx` and `styles.module.css`;
     - create `app/layouts/AppLayout/components/AccountMenu/index.tsx`;
     - create `app/routes/judge/Assignments/index.tsx`;
     - create `app/routes/shared/NotFound/index.tsx` and `styles.module.css`;
     - modify `app/main.tsx`;
     - delete `app/routes/shared/Home/index.tsx` and `app/routes/shared/Home/styles.module.css`.
   - **Symbols:** `AppLayout`, `NAVIGATION_BY_ROLE`, `Sidebar`, `Header`, `AccountMenu`, `Assignments`, `NotFound`, and `router` in `app/main.tsx`.
   - **Changes:**
     - **`NAVIGATION_BY_ROLE`:**

       | Role      | Items (label, path, lucide icon)                                                                                                                                       |
       | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
       | organizer | Dashboard `/dashboard` `LayoutGrid` · Events `/events` `CalendarDays` · Company settings `/company-settings` `Building` · Organizer access `/organizer-access` `Users` |
       | judge     | My assignments `/assignments` `ClipboardList`                                                                                                                          |

       Use the `Users` icon for Organizer access in every state.

     - **Sidebar:**
       - fixed, `var(--sidebar-width)` wide, `var(--navy-900)` background, full height;
       - the wordmark "Identiko": 30px bold white, centred in a 92px-tall top area;
       - nav items:
         - 44px tall, 12px side margin, 8px radius, 14px text, 12px gap between icon and text;
         - colour `rgba(255,255,255,0.85)`;
         - active: `var(--blue-600)` background with white text;
         - "active" means the route path starts with the item's path, so `/events/...` keeps Events active;
       - a footer with a top border of `rgba(255,255,255,0.12)`: a 36px avatar (`var(--blue-50)` background, navy initials), name (14px white), role label (12px, 60% white), and an `Ellipsis` button that opens the `AccountMenu`.
     - **Header:**
       - `var(--header-height)` tall, white, with a bottom border of `var(--border-subtle)`, and 32px horizontal padding;
       - left: the breadcrumb;
       - right:
         - the role `Select` (Organizer / Judge): 36px tall, bordered, 13px medium text;
         - a `CircleHelp` icon button with the tooltip "Help";
         - a vertical divider;
         - the avatar with a `ChevronDown`, which also opens the `AccountMenu`;
       - below 1024px: a `Menu` icon button on the left that opens a `Sheet` (side left) containing the same Sidebar.
     - **Breadcrumb:**
       - built from `useMatches()` and each route's `handle.crumb` (a string, or a function of the route's `params` returning a string);
       - rendered as "Identiko", a `ChevronRight` icon, then the crumbs joined with " / ";
       - the last crumb is in `var(--text-body)`; "Identiko" is in `var(--text-muted)`.
     - **`AccountMenu`** (`DropdownMenu`):
       - shows the user's name and email;
       - "Reset demo data" calls `resetStore()`, clears the query cache, shows the toast "Demo data reset", and navigates to `/`.
     - **Content area:**
       - `margin-left: var(--sidebar-width)` on desktop;
       - `var(--page-bg)` background;
       - 32px padding (24px below 1024px, 16px below 640px);
       - `<Outlet />` inside.
     - **`Assignments`** is a placeholder: page title "My assignments" and the subtitle "Your judging assignments will appear here." Folder 3 replaces it.
     - **`NotFound`:** "Page not found" with a "Back to home" button linking to `/`.
     - **`app/main.tsx`:**
       - wrap the app in `QueryClientProvider` › `SessionProvider` (inside the router, through a root layout route) › `Toaster`;
       - the router:
         - `/` renders `RoleHome`;
         - a layout route renders `AppLayout` with `ErrorBoundary: RouteErrorBoundary`. Its children are:
           - a `RequireRole role="organizer"` group:

             | Path                            | Crumb                   | Page    |
             | ------------------------------- | ----------------------- | ------- |
             | `dashboard`                     | "Dashboard"             | step 11 |
             | `events`                        | "Events"                | step 10 |
             | `events/:eventId/setup/:stepId` | "Events / Create event" | step 14 |
             | `events/:eventId/published`     | "Events / Create event" | step 20 |
             | `company-settings`              | "Company settings"      | step 13 |
             | `organizer-access`              | "Organizer access"      | step 12 |

           - a `RequireRole role="judge"` group: `assignments`, crumb "My assignments";
         - `*` renders `NotFound`.
       - Pages from later steps can be temporary stubs until their step is done.
       - `Toaster` uses top-center, 14px text and a white background.
     - Delete the old `Home` route.
   - **Expected outcome:** the shell matches the sidebar and header in every PNG at 1440px; below 1024px the sidebar opens from the menu button.
   - **Validation:**
     - `npm run typecheck` and `npm run lint` pass.
     - At 1440px, the Dashboard shell matches `DASHBOARD ORGANIZER.png` in the sidebar and header.
     - At 375px, the menu button opens the sidebar sheet.
   - **Depends on:** 7.

9. **Shared UI components**
   - **Files:** create, each as an `index.tsx` with its own `styles.module.css`:
     - `app/components/PageHeader/`
     - `app/components/StatusPill/`
     - `app/components/EmptyState/`
     - `app/components/QueryError/`
     - `app/components/DatePicker/`
     - `app/components/InviteDialog/`
     - `app/components/ConfirmDialog/`
     - `app/components/OutlineLinkButton/`
     - `app/components/Avatar/`
   - **Symbols:** `PageHeader`, `StatusPill`, `EmptyState`, `QueryError`, `DatePicker`, `InviteDialog`, `ConfirmDialog`, `OutlineLinkButton`, `InitialsAvatar`.
   - **Changes:**
     - **`PageHeader`** `{title, subtitle?, action?}`:
       - title 26px semibold in `var(--text-heading)`;
       - subtitle 14px in `var(--text-muted)`, 4px below the title;
       - the action is right-aligned;
       - below 640px the action wraps below the text at full width.
     - **`StatusPill`** `{tone: "neutral" | "success" | "info" | "warning", children}`:
       - 12px semibold, 22px tall, fully rounded, 10px horizontal padding;
       - colours from the step 2 pill tokens;
       - `warning` has a 1px `--pill-warning-border`.
     - **`EmptyState`** `{icon, title, description, action?}`: centred, with 48px vertical padding.
     - **`QueryError`** `{message, onRetry}`.
     - **`DatePicker`** `{value: string | null, onChange, placeholder, format: "long" | "short", invalid?, id}`:
       - a 40px bordered trigger (`var(--border-input)`, 8px radius) showing the formatted date, or the placeholder in `var(--text-disabled)`;
       - "long" is `MMM d, yyyy`; "short" is `MMM d`, used for Key deadlines;
       - opens a `Popover` with `Calendar` (react-day-picker);
       - stores the date as an ISO `yyyy-MM-dd` string.
     - **`InviteDialog`** `{open, onOpenChange, lockedRole?: MemberRole, onInvited?(member)}`. This matches `INVITE A PERSON.png`:
       - 480px wide;
       - title "Invite a person" at 18px semibold, with a close button;
       - a divider;
       - the body text "They'll receive an email invitation to join the {company.name} workspace.";
       - Email address* (placeholder `name@company.com`);
       - Role* `Select` (Organizer / Judge, default Organizer). It is disabled and set to `lockedRole` when one is given;
       - a footer divider, Cancel (outline), and "Send invitation" (navy).
       - Validation:
         - email required: "Enter an email address.";
         - email format: "Enter a valid email address.";
         - a service rejection is shown as an inline error under the email field.
       - On success: the toast "Invitation sent to {email}", then the dialog closes and resets.
     - **`ConfirmDialog`** `{open, onOpenChange, title, description, confirmLabel, tone: "danger", pending, onConfirm}`. This matches `REMOVE ACCESS.png`:
       - built on `alert-dialog`, 570px wide;
       - a 48px `--danger-50` circle with a `Trash2` icon in `--danger-600`;
       - the confirm button uses a `--danger-600` background and white text.
     - **`OutlineLinkButton`** `{to, children}`:
       - a router `Link` styled as the design's outline button: white background, 1px `var(--blue-200)` border, `var(--blue-600)` 14px medium text, 40px tall, 8px radius;
       - a trailing `ArrowRight` icon at 14px.
     - **`InitialsAvatar`** `{name, size}`: initials from the first letters of the first two words, on a `var(--blue-50)` circle with navy text.
   - **Expected outcome:** the shared pieces render consistently across pages.
   - **Validation:** `npm run typecheck` passes; each component is checked visually when used in steps 10–20.
   - **Depends on:** 8.

10. **Events list page**
    - **Files:**
      - create `app/routes/organizer/Events/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/Events/components/EventsTable/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/Events/eventActions.ts`.
    - **Symbols:** `Events`, `EventsTable`, `getEventAction(event, status)`, `filterEvents(events, search, status)`.
    - **Changes:** match `EVENTS.png`.
      - `PageHeader` "Events", with the subtitle "Create and manage your company hackathons." and a "+ Create event" button that calls `useCreateEvent`, disabled while pending.
      - **Toolbar:**
        - a 375px search input with a `Search` icon (placeholder "Search event");
        - a 130px status `Select`: All Status, Draft, Published, Ongoing, Completed;
        - 14px gap; 46px tall;
        - full width and stacked below 640px.
      - **Table card:** columns Event name | Status | Dates | Action. Rows are 80px tall.
        - The name cell has a 40px rounded-8 tile with a `Calendar` icon: blue tile (`--blue-50` background, blue icon) for drafts, grey tile (`--pill-neutral-bg`) for the rest.
        - Status uses `StatusPill`: draft→neutral, published→success, ongoing→info, completed→neutral.
        - Dates read "MMM d – MMM d, yyyy". Missing dates show "Dates not set".
      - **`getEventAction`:**
        - draft → "Continue setup" to `/events/:id/setup/{lastStep}`;
        - published or ongoing → "Manage" to `/events/:id`;
        - completed → "View event" to `/events/:id`.

        Actions are blue text links with `ArrowRight`.

      - **Filtering:** the search matches the name case-insensitively, combined with the status filter. Both are kept in the URL (`?q=&status=`).
      - **States:**
        - no events at all → `EmptyState` "No events yet" with a Create event button;
        - no matches → "No events match your filters" with a "Clear filters" button.
      - **Below 640px:** each event is a card with the tile, name, status pill, dates, and the action as a full-width row link.
      - **Pagination:** 10 per page, with Previous / Page n of m / Next shown only when there are more than 10.
    - **Expected outcome:** the page matches `EVENTS.png`, and filters and actions work.
    - **Validation:**
      - At 1440px, side by side with `EVENTS.png`.
      - Searching "climate" leaves one row; status Draft leaves one row.
      - Clicking "Continue setup" opens the wizard at the draft's `lastStep`.
    - **Depends on:** 9.

11. **Dashboard page**
    - **Files:** create `app/routes/organizer/Dashboard/index.tsx` and `styles.module.css`, plus `index.tsx` and `styles.module.css` in each of:
      - `app/routes/organizer/Dashboard/components/StatCard/`
      - `app/routes/organizer/Dashboard/components/AttentionCard/`
      - `app/routes/organizer/Dashboard/components/PeopleCard/`
      - `app/routes/organizer/Dashboard/components/QuickActions/`
      - `app/routes/organizer/Dashboard/components/RecentEvents/`
    - **Symbols:** `Dashboard`, `StatCard`, `AttentionCard`, `PeopleCard`, `QuickActions`, `RecentEvents`, `getPersonSubtitle(member, now)`.
    - **Changes:** match `DASHBOARD ORGANIZER.png`.
      - **Header:** "Welcome back, {first name}" with the subtitle "Here's what's happening across your company." and "+ Create event".
      - **Stat cards:** 4 equal columns with a 16px gap; 2 columns below 1024px; 2 columns with 12px gaps below 640px.

        | Card                | Icon            |
        | ------------------- | --------------- |
        | Total events        | `Calendar`      |
        | Active organizers   | `Users`         |
        | Judges              | `ClipboardList` |
        | Pending invitations | `Clock`         |

        Each card is 128px tall, with the label at 16px muted, the number at 28px semibold navy, and a 20px blue icon at the top right.

      - **Second row:** a two-column grid (about 1.5fr / 1fr) holding:
        - **Attention card:** "Events needing attention", with the subtitle "A few useful next steps, in one place." Each row reads "{eventName}: {n} applications waiting for review" with an `OutlineLinkButton` "Review applicants" to `/events/:id/applicants?status=pending`. Rows are divided by borders. When empty: "You're all caught up." in muted text.
        - **People card:** "People", with the subtitle "Recent invites and invitations awaiting acceptance."
          - rows show a 40px `InitialsAvatar`, the name, and "{Role} · {status}";
          - `getPersonSubtitle`:
            - invited → "Invitation pending";
            - active and joined within 14 days → "Recently joined";
            - otherwise → "Active";
          - an `OutlineLinkButton` "Manage access" to `/organizer-access`.

        The row stacks into one column below 1024px.

      - **Quick actions:**
        - "Create event" (navy, plus icon);
        - "Invite person" (outline blue, `Users` icon), which opens `InviteDialog`;
        - "Company settings" (outline grey, `Building` icon), which links to `/company-settings`.

        The buttons wrap below 640px.

      - **Recent events:** "Recent events", with the subtitle "Pick up where your company left off."
        - a table with a `var(--table-head-bg)` header row: Event name (blue link to the action URL) | Status | Dates | Action (`OutlineLinkButton`, labels from `getEventAction`);
        - an `OutlineLinkButton` "View all events" to `/events`;
        - below 640px, cards as in step 10.
      - Loading uses skeletons in the same grid.
    - **Expected outcome:** the page matches `DASHBOARD ORGANIZER.png` with live derived figures.
    - **Validation:**
      - At 1440px, side by side with the PNG.
      - Inviting a person through the quick action raises "Pending invitations" by 1 and puts them at the top of People.
    - **Depends on:** 10.

12. **Organizer access page**
    - **Files:**
      - create `app/routes/organizer/OrganizerAccess/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/OrganizerAccess/components/MembersTable/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/OrganizerAccess/components/MemberActions/index.tsx`.
    - **Symbols:** `OrganizerAccess`, `MembersTable`, `MemberActions`.
    - **Changes:** match `ORGANIZER ACCESS.png` (no NOTE banner).
      - `PageHeader` "Organizer access", with the subtitle "Invite people and manage access to this workspace." and "+ Invite person", which opens `InviteDialog`.
      - **Table:** Person (40px avatar, name 16px, email 14px muted) | Role (16px, `ROLE_LABELS`) | Status (`StatusPill`: active→success "Active", invited→warning "Invited") | an `Ellipsis` icon button labelled "Actions for {name}". Rows are 89px tall.
      - Show a "You" `StatusPill` (neutral) after the current user's name.
      - **`MemberActions` menu:**
        - invited members get "Resend invitation" (toast "Invitation resent");
        - everyone gets "Change role to {other role}";
        - everyone gets "Remove person" in danger colour.

        An item that is blocked by `getRemoveBlockReason` or `getRoleChangeBlockReason` is disabled, with the reason as helper text inside the item.

      - **Remove** opens `ConfirmDialog`: title "Remove this person?", description "{name} will lose access to the workspace and any assigned events. You can invite them again later.", confirm label "Remove person". On success: the toast "{name} was removed".
      - **Below 640px:** a card per member (avatar, name, email, then "{Role} · " plus the status pill), with the actions button at the top right.
    - **Expected outcome:** the page matches the PNG, and invite, resend, change role and remove all work, with the guards.
    - **Validation:**
      - At 1440px, against `ORGANIZER ACCESS.png`, `INVITE A PERSON.png` and `REMOVE ACCESS.png`.
      - Removing Alex (yourself) is disabled.
      - Removing Daniel removes him from the table and drops the dashboard's Judges count.
      - Inviting an existing email shows "This person already has access."
    - **Depends on:** 11.

13. **Company settings page (inferred design)**
    - **Files:** create `app/routes/organizer/CompanySettings/index.tsx` and `styles.module.css`, and `app/routes/organizer/CompanySettings/validation.ts`.
    - **Symbols:** `CompanySettings`, `validateCompany(values)`.
    - **Changes:** `COMPANY SETTINGS.png` is the wrong frame (a copy of Events), so build a page in the same visual language.
      - `PageHeader` "Company settings", with the subtitle "Manage your workspace profile and event defaults."
      - **Card "Workspace profile"** (max width 720px, same card style as the wizard cards):
        - Company name*;
        - Workspace URL*: an input with the static prefix "hackathonhub.com/";
        - Support email*;
        - Company logo: the "Upload logo" tile from wizard step 1;
        - Default brand color: a swatch plus hex input, as in wizard step 1.
      - **`validateCompany`:**
        - name required, max 60 characters;
        - slug required, matching lowercase letters, numbers and hyphens: "Use lowercase letters, numbers and hyphens.";
        - email valid;
        - brand colour a valid `#RRGGBB`.
      - **Footer:**
        - "Discard changes" (outline) and "Save changes" (navy), right-aligned;
        - both disabled until something changes;
        - Save disabled while it is pending.

        On success: the toast "Company settings saved".

      - Uses `useFormFields`.
      - Logo upload accepts `image/png`, `image/jpeg` and `image/svg+xml`, up to 1 MB. A larger file shows the toast error "Logo must be 1 MB or smaller." The logo is stored as a data URL.
    - **Expected outcome:** the settings persist, and new events take the default brand colour.
    - **Validation:** change the brand colour and save, create an event, and check that step 1 shows the new colour.
    - **Depends on:** 12.

14. **Wizard shell**
    - **Files:**
      - create `app/routes/organizer/EventSetup/index.tsx` and `styles.module.css`;
      - create `index.tsx` and `styles.module.css` in each of:
        - `app/routes/organizer/EventSetup/components/SetupStepper/`
        - `app/routes/organizer/EventSetup/components/SetupHeader/`
        - `app/routes/organizer/EventSetup/components/SetupFooter/`
      - create `app/routes/organizer/EventSetup/components/SetupCard/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/useEventDraft.ts`.
    - **Symbols:** `EventSetup`, `SetupStepper`, `SetupHeader`, `SetupFooter`, `SetupCard`, `useEventDraft(eventId)`.
    - **Changes:**
      - **`EventSetup`:**
        - reads `eventId` and `stepId` from the params;
        - an unknown `stepId` redirects to `details`;
        - an event that is already published redirects to `/events/:id`.
      - **`useEventDraft`:**
        - returns `{event, update(patch), saveState: "idle" | "saving" | "saved" | "error", lastSavedAt}`;
        - `update` applies the patch to local state at once and calls `useUpdateEventDraft` debounced by 600ms through `useDebouncedCallback`, merging the pending patches;
        - on error, `saveState` becomes `"error"` and the toast "Couldn't save draft. Retrying…" shows; it retries once after 2 seconds.
      - Visiting a step adds it to `visitedSteps` and sets `lastStep`.
      - **Desktop layout** (at least 1024px), matching the wizard PNGs:
        - a left column, 228px wide: "EVENT SETUP" (12px semibold uppercase muted, 0.04em letter spacing) and the `SetupStepper`;
        - the main column, 32px gap.
      - **`SetupStepper`:**
        - each step is a 56px row: a 32px circle (`Check` icon when complete; the number otherwise; `!` in warning colour for `has_errors`), the label (14px), and the state text (12px muted: Not started / In progress / Complete / Has errors);
        - a 2px connector line between circles;
        - the current step has a `var(--blue-50)` background and 8px radius;
        - each row is a button that navigates to its step.
      - **`SetupHeader`:**
        - "STEP n OF 5" (12px semibold `var(--blue-600)`) above the step title (26px semibold navy);
        - on the right, the save status and a "Save and exit" outline button;
        - save status shows a green dot with "Draft saved · {relative time}" (using `date-fns` `formatDistanceToNowStrict` plus " ago", refreshed every 30 seconds), or "Saving…" while saving.
      - **"Save and exit"** flushes any pending save, shows the toast "Draft saved", and navigates to `/events`.
      - **`SetupFooter`:**
        - pinned at the end of the main column, with a top border;
        - Back (grey, disabled only on step 1);
        - "Continue →" (navy) on steps 1–4; hidden on step 5, where publishing happens in the page body.
        - Continue navigates to the next step even if the current one has errors. The stepper shows `has_errors` afterwards.
      - **`SetupCard`** `{title, description?, children}`: white, 1px `var(--border-subtle)`, `var(--radius-card)`, 24px padding, title 20px semibold navy, description 14px muted with a 2-line maximum width of 260px where the PNG wraps it (step 1 cards).
      - **Below 1024px:** the stepper becomes a horizontal row of 5 numbered circles above the header; the labels are hidden.
      - **Below 640px:**
        - a compact header: "Step n of 5", the title, and a thin progress bar of 5 segments (complete or current segments in blue);
        - the save status sits under the title;
        - "Save and exit" becomes a ghost button labelled "Exit";
        - the footer becomes a sticky bottom bar (white, shadow, 12px padding) with full-width Back and Continue buttons sharing the width 1:2.
    - **Expected outcome:** the frame of every wizard step matches the PNGs, and navigation and autosave work.
    - **Validation:**
      - At 1440px, the stepper, header and footer match `CREATE EVENT.png`.
      - Typing in a field shows "Saving…" and then "Draft saved · 0 seconds ago" (displayed as "just now" for under 10 seconds).
      - A reload keeps the value.
    - **Depends on:** 13.

15. **Step 1: Event details**
    - **Files:**
      - create `app/routes/organizer/EventSetup/steps/DetailsStep/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/components/EventPreviewCard/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/components/LogoUpload/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/components/ColorField/index.tsx` and `styles.module.css`.
    - **Symbols:** `DetailsStep`, `EventPreviewCard`, `LogoUpload`, `ColorField`.
    - **Changes:** match `CREATE EVENT.png`.
      - **Layout:** the main form column is 517px wide, and a 300px "LIVE PREVIEW" column sits on the right.
      - **Card "Event details"** (description "Add the information people need to understand your event."):
        - Event name*;
        - Description* (textarea, 4 rows), with the helper "Shown on the shareable event page.";
        - Start date* and End date* (`DatePicker` long, 113px wide each);
        - **Format** (inferred, because the preview shows it): a `Select` with Online / In person / Hybrid, 180px wide, on the same row after the dates.
      - **Card "Key deadlines"** (description "You can adjust these while the event is still a draft."): four short `DatePicker`s in a row, labelled Applications, Submissions, Judging, Results, each 83px wide. "Judging" is inferred and needed by the event workspace timeline.
      - **Card "Challenge tracks"** (description "Use one track for a simple event, or add more for distinct challenges."):
        - each track is a 242px grey panel (`var(--page-bg)` background, 1px border, 8px radius) headed "TRACK n" (12px semibold muted), with a name input and a description textarea (placeholder "Describe this challenge track");
        - a `Trash2` icon button at the top right when there is more than one track (inferred);
        - "+ Add track" is an outline blue button.
      - **Card "Event branding":**
        - "Event logo" uses `LogoUpload`: a 112×60 tile with an `Upload` icon and "Upload logo" link text. After upload it shows the image thumbnail with "Replace" and "Remove" links. File rules are the same as step 13.
        - "Brand color" uses `ColorField`: a 113×60 tile with a 10×22 rounded swatch and the hex text. Clicking opens a native colour input. The hex text is editable and validated as `#RRGGBB`.
      - **`EventPreviewCard`** `{event, company, variant: "draft" | "published"}`:
        - a white card with a 6px top bar in the event's `brandColor`;
        - a 32px logo tile (the uploaded logo, or the company initial in white on navy) beside the company name in uppercase (12px semibold);
        - a "Applications open" pill (info) for the draft variant, or a "Published" pill (success) for the published one;
        - the event name (22px semibold navy; placeholder "Untitled event" when empty);
        - the description (14px muted; placeholder "Your event description will appear here.");
        - for the draft variant: a full-width navy "Apply to participate" button (not interactive) and a footer strip (`var(--page-bg)`) with "Starts" and the start date (or "Not set"), and "Format" and the format label;
        - for the published variant: no button; a divider, then "{start} – {end}" labelled "Event dates" and "{applications deadline}" labelled "Apply by".
      - **Preview header:** "LIVE PREVIEW" (12px uppercase muted) with an "Event page" link (`Eye` icon), which opens the preview in a `Dialog`.
      - Errors from `validateDetails` show under each field once the field has been changed or the step has been visited before.
      - **Below 1024px:** the preview column is hidden, and a "Preview event page" outline button above the first card opens the same `Dialog`.
      - **Below 640px:** form fields are full width; dates stack 2 per row; Key deadlines are a 2×2 grid; the track panel is full width.
    - **Expected outcome:** step 1 matches the PNG, the preview updates live, and the data saves automatically.
    - **Validation:**
      - At 1440px, against `CREATE EVENT.png`.
      - Setting the end date before the start date shows "End date must be on or after the start date."
      - Changing the brand colour changes the preview's top bar.
    - **Depends on:** 14.

16. **Step 2: Participation**
    - **Files:**
      - create `app/routes/organizer/EventSetup/steps/ParticipationStep/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/components/CheckboxTile/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/components/NumberStepper/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/components/ToggleRow/index.tsx` and `styles.module.css`.
    - **Symbols:** `ParticipationStep`, `CheckboxTile`, `NumberStepper`, `ToggleRow`.
    - **Changes:** match `CREATE EVENT-1.png`. Cards here use the wider column, with content up to 566px.
      - **Card "Application questions"** (description "Ask only what organizers need to review an application."):
        - each question is a grey panel holding a 322px input and a "Required question" checkbox (13px);
        - a trash icon when there is more than one question;
        - "+ Add question".
      - **Card "Eligibility requirements"** (description "Applicants must confirm each selected requirement."):
        - a 2-column grid of `CheckboxTile`s (278×46, 1px border, 8px radius, 16px checkbox, 15px label);
        - "+ Add custom rule" adds a tile with an inline text input (placeholder "Describe the requirement") and a trash icon.
      - **Card "Application review":** a `ToggleRow` "Manual review by organizers", with the helper "When off, eligible applications are approved automatically."
      - **Card "Team rules":**
        - `ToggleRow` "Allow teams" (helper "Participants can work together on one submission.");
        - when it is on:
          - `NumberStepper` "Minimum team size" (inferred; helper "Teams below this size can't submit."), range 1–10;
          - `NumberStepper` "Maximum team size" (helper "Including the team creator."), range from the minimum to 10;
          - `ToggleRow` "Participant invitations" (helper "Allow approved participants to invite teammates.");
        - rows are separated by dividers.
      - **`NumberStepper`:** 112×40 bordered: a − button, the value, a + button. Buttons are disabled at the limits.
      - **`ToggleRow`:** label (15px medium) and helper (13px muted) on the left; a `Switch` on the right (44×24, on = `var(--blue-600)`).
      - **Below 640px:** the eligibility grid is a single column; inputs are full width.
    - **Expected outcome:** step 2 matches the PNG, and the team controls hide when teams are off.
    - **Validation:** at 1440px, against `CREATE EVENT-1.png`; turning off "Allow teams" hides the three team controls; the minimum can't exceed the maximum.
    - **Depends on:** 15.

17. **Step 3: Optional modules**
    - **Files:** create `app/routes/organizer/EventSetup/steps/ModulesStep/index.tsx` and `styles.module.css`.
    - **Symbols:** `ModulesStep`.
    - **Changes:** match `CREATE EVENT-3.png`.
      - **Info banner:** `var(--blue-50)` background, `var(--blue-200)` border, 8px radius. Title "Keep setup simple" (15px medium navy) and the text "These modules are optional. Only turn them on when they are essential to your challenge." (13px).
      - **Module cards:**
        - an "Optional" pill (neutral when off, info when on);
        - the title: blue when the module is off, navy 20px semibold when it is on;
        - the description;
        - a `Switch` at the top right;
        - the card border is `var(--blue-200)` when on, and the background `var(--page-bg)` when off.
      - **"Identity verification"** has the description "Ask participants to verify their identity before joining." and no extra fields.
      - **"Developer documentation and API access"** has the description "Give participants the technical resources needed for the challenge." When on, it shows, under a divider:
        - "Documentation link" (a URL input, 566px wide; error "Enter a valid https:// link.");
        - "API credential instructions" (textarea, 4 rows).
    - **Expected outcome:** step 3 matches the PNG.
    - **Validation:** at 1440px, against `CREATE EVENT-3.png`; turning documentation off hides its fields and clears its validation error.
    - **Depends on:** 16.

18. **Step 4: Submissions & judging**
    - **Files:**
      - create `app/routes/organizer/EventSetup/steps/SubmissionsStep/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/components/CriteriaEditor/index.tsx` and `styles.module.css`;
      - create `app/routes/organizer/EventSetup/components/JudgePicker/index.tsx` and `styles.module.css`.
    - **Symbols:** `SubmissionsStep`, `CriteriaEditor`, `JudgePicker`.
    - **Changes:** match `CREATE EVENT-2.png`. The title is "Submissions & judging".
      - **Card "Submission requirements"** (description "Choose the bounded set of items every team must provide."):
        - a 2-column `CheckboxTile` grid of the five presets plus any custom fields;
        - "+ Add custom field" is a dashed tile in the grid that adds a custom tile with an inline label input;
        - "Submission deadline*" is a 260px `DatePicker` bound to `deadlines.submissions`, the same value as step 1. Helper: "Same as the Submissions deadline in Event details."
      - **Card "Judging criteria"** (description "Scores are calculated from the maximum score and weight."):
        - a header row (12px muted; inferred for clarity): Criterion | Description | Max score | Weight;
        - each criterion row has the name (128px), description (192px, 13px), max score (80px number), weight (80px number with a "%" suffix inside) and a trash icon (disabled when only one criterion is left);
        - under the rows, "Total weight: {n}%" is green when it is 100 and red with "must equal 100%" otherwise;
        - "+ Add criteria" adds {name "", description "", maxScore 10, weight 0}.
      - **Card "Judges"** (description "Select people with Judge access, or invite someone by email."):
        - `JudgePicker` lists every judge member as a 566×58 bordered row: checkbox, 32px avatar, name, and a status pill (Active success / Invited warning);
        - checking a row adds that member's id to `judgeIds`;
        - "+ Invite judge by email" opens `InviteDialog` with `lockedRole="judge"`; `onInvited` adds the new member to `judgeIds`;
        - with no judges at all: "No judges yet. Invite someone to get started."
      - **Below 640px:** each criterion becomes a stacked mini card (the name full width, the description full width, then max score and weight side by side, with the trash icon).
    - **Expected outcome:** step 4 matches the PNG, the weight total is shown live, and invited judges are selected automatically.
    - **Validation:**
      - At 1440px, against `CREATE EVENT-2.png`.
      - Changing a weight to 30 shows "Total weight: 95% – must equal 100%".
      - Inviting `new.judge@example.com` adds a checked row.
    - **Depends on:** 17.

19. **Step 5: Review & publish**
    - **Files:** create `app/routes/organizer/EventSetup/steps/ReviewStep/index.tsx` and `styles.module.css`.
    - **Symbols:** `ReviewStep`, `getSetupSummary(event, members)` (in the same folder, file `summary.ts`).
    - **Changes:** match `CREATE EVENT-4.png` when blocked, and `CREATE EVENT-5.png` when ready.
      - **Card "Ready to publish?"** (description "Complete the required items below before making the event page available."):
        - one row per `getPublishChecklist` item;
        - done items have a 20px green check circle and 15px text;
        - items not done sit in a `--warning-bg` row with a `--warning-border` border, 8px radius and 48px height, with an `AlertTriangle` icon and a right-aligned blue "Fix" link to `fixStep`;
        - the judge item's link is labelled "Assign judge", as in the PNG.
      - **Card "Setup summary":** four rows, each with a title (15px medium), a summary (14px muted) and an "Edit" link to its step. `getSetupSummary` builds:
        - **details:** "{name} · {date range}";
        - **participation:** "{Manual review | Automatic approval} · {Teams of up to {max} | Individual participation}";
        - **modules:** a comma list of the enabled modules ("Developer documentation enabled", "Identity verification enabled"), or "No optional modules";
        - **submissions & judging:** "{n} required items · {n} criteria · {n} judge(s)", with the correct singular or plural.
      - **Publish card:**
        - a centred "Publish event" button (180×40), navy when `canPublish` and grey and disabled otherwise;
        - the caption "Complete all required items to publish." when blocked, or "Your event page will go live immediately." when ready;
        - publishing calls `usePublishEvent`, shows "Publishing…" while pending, and navigates to `/events/:id/published` on success;
        - an error shows as a toast.
    - **Expected outcome:** blocked and ready states match their PNGs, and publishing works.
    - **Validation:**
      - With no judges, the checklist shows the warning and Publish is disabled.
      - After selecting Maya in step 4, Publish is enabled and the stepper shows Review as In progress (not Has errors).
    - **Depends on:** 18.

20. **Publish success page**
    - **Files:** create `app/routes/organizer/EventPublished/index.tsx` and `styles.module.css`.
    - **Symbols:** `EventPublished`, `PUBLIC_EVENT_HOST = "hackathonhub.com"`, `getPublicEventUrl(company, event)` (in `app/features/events/publicUrl.ts`).
    - **Changes:** match `CREATE EVENT-7.png`.
      - A centred card, 876px wide, with 40px vertical padding:
        - a 56px `--pill-success-bg` circle with a green `Check`;
        - "Your event is live" (28px semibold navy);
        - the text "{name} is published. Share the event page when you're ready to welcome applicants.";
        - a link field, 600×56 with a `var(--page-bg)` background: `Link` icon, the URL `{PUBLIC_EVENT_HOST}/{company.slug}/{event.slug}`, and a "Copy" outline button (`Copy` icon) that copies `https://` plus the URL, shows the toast "Link copied", and shows "Copied" for 2 seconds;
        - `EventPreviewCard` with the published variant, 648px wide;
        - "Back to events" (outline) linking to `/events`, and "Go to event overview" (navy) linking to `/events/:id`.
      - Visiting this page for an event that isn't published redirects to its setup page.
      - **Below 640px:** card padding is 20px; the link field wraps the URL with the Copy button full width below it; the buttons stack full width.
    - **Expected outcome:** the page matches `CREATE EVENT-7.png`.
    - **Validation:** after publishing, the page matches the PNG and Copy shows its toast.
    - **Depends on:** 19.

21. **Final verification**
    - **Files:** none new.
    - **Symbols:** none.
    - **Changes:**
      - Run `npm run format`.
      - Fix every typecheck, lint and test failure.
      - Confirm there are no `console.log` calls and no hard-coded hex colours in `.tsx` or `.module.css` files outside `app/app.css`.
    - **Expected outcome:** a clean build.
    - **Validation:** `npm run typecheck && npm run lint && npm test && npm run build` all pass, and `grep -rn "#[0-9a-fA-F]\{6\}" app --include=*.module.css` returns nothing.
    - **Depends on:** 20.

# Assumptions

- **Router:** React Router Data Mode in `app/main.tsx` (`createBrowserRouter`), per `AGENTS.md`. There are no framework-mode files.
- **No backend:** there is no backend. Mock services follow the user's decision and the services pattern from identiko-hackathon (`app/services/*`, promise-returning functions).
- **shadcn components:** they come from the `base-nova` registry through `components.json`; registry access was verified (HTTP 200).
- **Fonts:** Inter Variable is the design font. The PNG letterforms match Inter, and `@fontsource-variable/inter` is already installed.
- **Folder scope:** the event workspace (`/events/:id` and its tabs) belongs to the Hackathon design folder. Until then, links to `/events/:id` show `NotFound`. This is accepted.
- **Dates:** relative seed dates are used so each status appears, because the PNG dates are placeholders (user decision).

# Stop-and-ask conditions

- **The shadcn CLI fails** (network or registry error) for any component in step 3. Hand-writing the components from `@base-ui/react` would change their API. Ask: "shadcn add failed for {components}: should I hand-write them on @base-ui/react primitives?"
- **`app/main.tsx`, `app/app.css` or `AGENTS.md` differ** materially from the inspected versions: `main.tsx` no longer uses `createBrowserRouter`, or `app.css` no longer imports `./shadcn/tailwind.css`. The plan's integration points would be wrong. Ask what changed.

# Definition of done

- [ ] All files and symbols in steps 1–20 exist as named, and `app/routes/shared/Home` has been removed.
- [ ] Every Admin PNG has a matching route, and at 1440px it matches the PNG side by side (with no NOTE banners).
- [ ] At 375px every page is usable: the sidebar is in a sheet, tables are cards, the wizard is compact, and nothing overflows horizontally.
- [ ] The role select switches between Organizer and Judge; the judge lands on the `/assignments` placeholder.
- [ ] Create → steps 1–5 → publish → success works on fresh seed data; the event then shows as Published or Ongoing in Events.
- [ ] Invite, resend, change role and remove work, with duplicate and self/last-organizer guards; the dashboard figures update.
- [ ] Company settings save and their brand colour applies to new events.
- [ ] Loading, empty and error states and toasts are present on every data view and mutation.
- [ ] `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass; the `*.test.ts` files from step 4 exist and pass.
- [ ] No dependencies beyond the shadcn CLI components were added; there are no hex colours outside `app/app.css`.
