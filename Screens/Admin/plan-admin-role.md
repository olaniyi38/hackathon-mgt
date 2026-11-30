# Plan: Administrator role (Screens/Admin as designed)

Context: the user wants the `Screens/Admin` folder built as is, as its own **Administrator** role, separate from Organizer. The Admin screens are already built (as the Organizer role) and validated, so this is a role change, not a rebuild. The PNGs show "Administrator" in the header role select, in the sidebar footer and in the Organizer access Role column.

Resolved split (lead decision, because the Organizer PNGs carry no visible difference):

- **Administrator (`admin`)** sees exactly the Admin folder: Dashboard, Events (and the setup wizard, published page and event workspace), Company settings, Organizer access. Signed in as Alex Morgan.
- **Organizer (`organizer`)** runs events: Dashboard and Events (with setup, published and workspace). It cannot open Company settings or Organizer access, and the Dashboard hides their entry points. Signed in as Priya Shah.
- **Judge (`judge`)** is unchanged.

# Steps

1. **Add the `admin` role type and label**
   - **Files:** modify `app/features/people/types.ts`.
   - **Symbols:** `MemberRole`, `ROLE_LABELS`.
   - **Changes:** `MemberRole` becomes the union `"admin" | "organizer" | "judge"`. `ROLE_LABELS` gets `admin: "Administrator"` as its **first** key, then `organizer: "Organizer"`, then `judge: "Judge"`. The order matters: `Header` and `InviteDialog` build their select options from `Object.keys(ROLE_LABELS)`, so the selects list Administrator, Organizer, Judge.
   - **Expected outcome:** typecheck reports every `Record<MemberRole, …>` that lacks an `admin` key (`NAVIGATION_BY_ROLE`, `HOME_PATH_BY_ROLE`). Those are fixed in later steps.
   - **Validation:** `npm run typecheck` lists only the expected missing-key errors.
   - **Depends on:** None.

2. **Seed and store: Alex is an administrator; add an organizer persona**
   - **Files:** modify `app/services/mockStore/types.ts` and `app/services/mockStore/seed.ts`.
   - **Symbols:** the store state interface in `types.ts` (has `currentUserId`, `currentJudgeId`); `STORE_VERSION`, `createSeedMembers` and `createSeedState` (the function returning `version`, `currentUserId`, `currentJudgeId`) in `seed.ts`.
   - **Changes:**
     - Add `currentOrganizerId: string` to the store state interface, directly after `currentUserId`.
     - In `createSeedMembers`, set Alex Morgan's (`ALEX_ID`) role to `"admin"`. Priya Shah stays `organizer`, active. Jordan Lee stays `organizer`, invited. Judges are unchanged.
     - Add a constant `PRIYA_ID = "member-priya"` next to `ALEX_ID`/`MAYA_ID`, use it for Priya's `seedMember` call, and return `currentOrganizerId: PRIYA_ID` from the seed state.
     - Bump `STORE_VERSION` from 3 to 4 so saved stores reseed.
   - **Expected outcome:** a fresh store has Alex as `admin` and a `currentOrganizerId` of `member-priya`.
   - **Validation:** `npm run typecheck` shows no store-shape errors; `npm test` passes the existing store and seed tests.
   - **Depends on:** 1.

3. **Permissions: last-administrator guard and workspace-management check**
   - **Files:** modify `app/features/people/permissions.ts` and `app/features/people/permissions.test.ts`.
   - **Symbols:** `getRemoveBlockReason`, `getRoleChangeBlockReason`, `LAST_ORGANIZER_REASON` (rename), new `canManageWorkspace`.
   - **Changes:**
     - Rename `LAST_ORGANIZER_REASON` to `LAST_ADMIN_REASON` with the text "A workspace needs at least one active administrator."
     - `getRemoveBlockReason`: the self check stays first. The "only active" check now counts members with role `"admin"` and status `"active"`, and blocks when the target is the only one.
     - `getRoleChangeBlockReason`: if the target is the current user, return `SELF_ROLE_CHANGE_REASON` (any role). Otherwise, if the target is the only active admin, return `LAST_ADMIN_REASON`. Otherwise return `null`. Drop the old early `null` return for non-organizers. Keep the signature and JSDoc, updated to say "administrator".
     - Add an exported `canManageWorkspace(role: MemberRole): boolean` that returns true only for `"admin"`, with JSDoc. It gates Company settings, Organizer access and their entry points.
     - Tests: update the existing cases to use `admin` wherever they meant "the last organizer". Add these cases:
       - "blocks removing the only active administrator";
       - "allows removing an organizer when one administrator remains";
       - "blocks changing your own role, whatever the role";
       - "allows changing an organizer's role";
       - "canManageWorkspace is true only for admin".
   - **Expected outcome:** the guards protect the last administrator, and organizers are managed freely.
   - **Validation:** `npm test -- app/features/people/permissions.test.ts` passes.
   - **Depends on:** 1.

4. **Session: default role, the organizer persona and a stored-role guard**
   - **Files:** modify `app/context/SessionContext.tsx`.
   - **Symbols:** `DEFAULT_ROLE`, `isMemberRole`, `SessionProvider` (`currentUser` memo).
   - **Changes:**
     - `DEFAULT_ROLE` becomes `"admin"`.
     - `isMemberRole` accepts `"admin"`, `"organizer"` and `"judge"`. Implement it by checking membership in `Object.keys(ROLE_LABELS)`, so a future role needs no second edit.
     - In the `currentUser` memo, read `currentUserId`, `currentOrganizerId` and `currentJudgeId` from `readStore()`, and pick the id through a local `Record<MemberRole, string>` named `userIdByRole` (admin → `currentUserId`, organizer → `currentOrganizerId`, judge → `currentJudgeId`).
     - A stored `"organizer"` value stays valid and now signs in as Priya.
   - **Expected outcome:** the sidebar footer shows Alex Morgan / Administrator for admin, Priya Shah / Organizer for organizer, and Maya Thompson / Judge for judge.
   - **Validation:** checked in the browser in step 9; `npm run typecheck` passes.
   - **Depends on:** 2.

5. **Navigation, home redirect and route guards**
   - **Files:** modify `app/layouts/AppLayout/navigation.ts`, `app/routes/shared/RoleHome.tsx`, `app/routes/shared/RequireRole.tsx` and `app/main.tsx`.
   - **Symbols:** `NAVIGATION_BY_ROLE`, `HOME_PATH_BY_ROLE`, `RequireRole` and its `RequireRoleProps`, the `router` definition.
   - **Changes:**
     - `NAVIGATION_BY_ROLE.admin` gets the current four organizer items (Dashboard, Events, Company settings, Organizer access) in that order. `organizer` keeps only Dashboard and Events. `judge` is unchanged.
     - `HOME_PATH_BY_ROLE.admin` is `"/dashboard"`.
     - `RequireRoleProps.role` becomes `roles: MemberRole[]`. Redirect to `/` when `session.role` is not in `roles`.
     - In `main.tsx`, split the current `RequireRole role="organizer"` group into two sibling groups under `AppLayout`:
       - `roles={["admin", "organizer"]}` holds dashboard, events, `events/:eventId/setup/:stepId`, `events/:eventId/published` and `events/:eventId` with its children;
       - `roles={["admin"]}` holds `company-settings` and `organizer-access`.
     - Hoist both role arrays into named constants in `main.tsx` (`EVENT_ROLES`, `WORKSPACE_ADMIN_ROLES`). The judge group becomes `roles={["judge"]}`, hoisted as `JUDGE_ROLES`.
     - Route paths, handles and crumbs are unchanged.
   - **Expected outcome:** an organizer visiting `/company-settings` or `/organizer-access` is sent to `/dashboard`, and an admin reaches every Admin screen.
   - **Validation:** `npm run typecheck`; browser check in step 9.
   - **Depends on:** 1, 4.

6. **Dashboard: count both organizing roles; hide admin-only entry points for organizers**
   - **Files:** modify `app/services/dashboard/index.ts`, `app/routes/organizer/Dashboard/index.tsx`, `app/routes/organizer/Dashboard/components/QuickActions/index.tsx` and `app/routes/organizer/Dashboard/components/PeopleCard/index.tsx`.
   - **Symbols:** the `activeOrganizers` stat filter in the dashboard service, `QuickActionsProps`, `PeopleCard` props, and the `Dashboard` component.
   - **Changes:**
     - The "Active organizers" stat counts active members whose role is `"admin"` or `"organizer"`. Use a named constant `ORGANIZING_ROLES: MemberRole[]` in the service.
     - `Dashboard` computes `const canManage = canManageWorkspace(session.role)` and passes it as `canManageWorkspace` to `QuickActions` and `PeopleCard`. Render the dashboard `InviteDialog` only when `canManage` is true.
     - `QuickActions`: add a required `canManageWorkspace: boolean` prop. When false, omit the "Invite person" button and the "Company settings" link, leaving "Create event".
     - `PeopleCard`: add a required `canManageWorkspace: boolean` prop. When false, omit the "Manage access" link; the people list still shows.
     - The admin layout must stay pixel-identical to today.
   - **Expected outcome:** the admin dashboard looks unchanged. The organizer dashboard shows only "Create event" in Quick actions and no "Manage access".
   - **Validation:** `npm run typecheck`; browser check in step 9.
   - **Depends on:** 3, 4.

7. **Organizer access: three-role change actions**
   - **Files:** modify `app/routes/organizer/OrganizerAccess/components/MemberActions/index.tsx`.
   - **Symbols:** `getOtherRole` (delete), `MemberActions`, `handleChangeRole`.
   - **Changes:**
     - Delete `getOtherRole`.
     - Build `targetRoles` as the keys of `ROLE_LABELS` minus `member.role`, and render one `DropdownMenuItem` per target role, labelled "Change role to {ROLE_LABELS[role]}". Each item is disabled with the shared `roleBlockReason` shown beneath it, as today.
     - `handleChangeRole` takes the target role. Pass it through a small named handler built per item with `useCallback`, or a `data-role` attribute read in a single `handleChangeRole`. Use the `data-role` approach to avoid per-item closures.
     - "Resend invitation" and "Remove person" are unchanged.
     - `InviteDialog` needs no code change: its options come from `ROLE_LABELS` (now Administrator, Organizer, Judge), and its default stays `"organizer"`, matching `INVITE A PERSON.png`.
   - **Expected outcome:** for a judge, the menu offers "Change role to Administrator" and "Change role to Organizer". For Alex (self), both role items are disabled with "You can't change your own role."
   - **Validation:** `npm run typecheck`; browser check in step 9.
   - **Depends on:** 1, 3.

8. **Docs**
   - **Files:** modify `AGENTS.md` and `Screens/implementation-plan.md`.
   - **Symbols:** `AGENTS.md` lines "Staff roles are `organizer` and `judge`." and the routes grouping line; `Screens/implementation-plan.md` "Global decisions → Roles" bullet.
   - **Changes:**
     - `AGENTS.md`: staff roles are `admin` (Administrator), `organizer` and `judge`. Note that admin and organizer share the routes in `app/routes/organizer/`, and that Company settings and Organizer access are admin-only.
     - Tracker: replace the Roles bullet with the three-role split above, and add a row "Admin vs Organizer" to the Admin issue table: "Identical PNGs; Administrator renders the Admin folder as designed, Organizer is limited to Dashboard and Events."
   - **Expected outcome:** the docs match the code.
   - **Validation:** read both files.
   - **Depends on:** 5, 6, 7.

9. **Validate against the PNGs and exercise the flows**
   - **Files:** none (`.design-compare/` output is git-ignored).
   - **Symbols:** none.
   - **Changes:** with the dev server running (`npm run dev`, port 5173), run each of these and inspect each `<name>-blend.png`:
     - `python3 scripts/compare-design.py "Screens/Admin/DASHBOARD ORGANIZER.png" http://localhost:5173/dashboard admin-dashboard --role admin`
     - `python3 scripts/compare-design.py "Screens/Admin/EVENTS.png" http://localhost:5173/events admin-events --role admin`
     - `python3 scripts/compare-design.py "Screens/Admin/ORGANIZER ACCESS.png" http://localhost:5173/organizer-access admin-access --role admin`

     The header select, sidebar footer and Alex's Role cell must read "Administrator" and line up with the PNG. If the select text is clipped or wraps, widen `.roleSelect` in `app/layouts/AppLayout/components/Header/styles.module.css` to fit "Administrator" as drawn in the PNG (about 128px wide).

     Then check these flows in a browser:
     - switch to Organizer: the sidebar shows Dashboard and Events, the footer shows Priya Shah / Organizer, and `/organizer-access` redirects to `/dashboard`;
     - switch to Judge, then back to Administrator;
     - invite a person as Administrator.

   - **Expected outcome:** mean diffs no worse than the recorded values (dashboard 3.0, events 5.3, access 5.9, ±0.5), with labels matching the PNG.
   - **Validation:** the three commands above, plus `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`, all passing.
   - **Depends on:** 1–8.

# Assumptions

- `Screens/Admin` and `Screens/Organizer` are pixel-identical: every pair differs by at most 29/255 (compression noise), with no pixel over 40. The Organizer role's narrower access is a lead decision, not something drawn. Evidence: the lead's comparison this session, and the user's "they are not the same as organizer".
- `ROLE_LABELS` key order drives the select order (`Header/index.tsx` line 21, `InviteDialog/index.tsx` `ROLE_OPTIONS`).
- `scripts/compare-design.py --role` writes the given string verbatim to `hackathon-mgt.role`, so `--role admin` works once `isMemberRole` accepts it.
- Bumping `STORE_VERSION` reseeds every browser, which is acceptable for mock data (`store.ts` discards mismatched versions).
- `changeMemberRole` in `app/services/people/index.ts` calls `getRoleChangeBlockReason` with `state.currentUserId` (Alex), which is right because only admins reach Organizer access.

# Stop-and-ask conditions

- **The 1440 overlay of any of the three Admin screens gets worse by more than 1.0** after the change, and the cause isn't the role select width.
  - **Why stop:** the admin view must stay pixel-matched.
  - **Ask:** "Admin screen X regressed from A to B because of Y. Should I accept it or restore the previous layout?"
- **A file named in these steps is missing or materially different** from what is described (for example `RequireRole` already takes an array).
  - **Why stop:** the steps were planned against the inspected code.
  - **Ask:** "File X differs from the plan in Y. How should I proceed?"

# Definition of done

- [ ] `MemberRole` includes `admin`, labelled "Administrator", listed first in every role select.
- [ ] A fresh store has Alex as `admin`, `currentOrganizerId` set to `member-priya`, and `STORE_VERSION` 4.
- [ ] Administrator sees all four nav items, and the header, footer and access table read "Administrator".
- [ ] Organizer sees Dashboard and Events only; `/company-settings` and `/organizer-access` redirect; the dashboard hides Invite person, Company settings and Manage access.
- [ ] The last-administrator and self guards work, and the role menu offers both other roles.
- [ ] `permissions.test.ts` covers the new cases; typecheck, lint, tests and build pass.
- [ ] Admin overlays: dashboard about 3.0, events about 5.3, access about 5.9.
- [ ] `AGENTS.md` and `Screens/implementation-plan.md` updated; no new dependencies; no unrelated edits.
