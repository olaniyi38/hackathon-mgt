# AGENTS.md

Guidance for Codex and other coding agents working in this repository.

## Repository Shape

- This is a Vite React app using React Router Data Mode.
- `index.html` is the static document shell and loads `/app/main.tsx`.
- `app/main.tsx` is the client entry point. It creates the `createBrowserRouter` route object, renders `RouterProvider`, imports global CSS, and wires up app-wide providers.
- `app/routes/` contains route components, grouped by role in `organizer/`, `judge/`, and `shared/`. Route folders use PascalCase directories, for example `app/routes/shared/NotFound/index.tsx`.
- `app/layouts/` contains layout route components.
- `app/components/` contains components reused across routes, including the route error boundary.
- `app/shadcn/ui/` contains shadcn components, and `app/shadcn/tailwind.css` holds the shadcn Tailwind variants.
- `app/services/` contains typed mock services grouped by domain, backed by `app/services/mockStore/`. Each service returns a Promise, so a real API can replace the body later without touching callers.
- `app/context/` contains React context providers.
- `app/hooks/` contains shared hooks.
- `app/features/<domain>/` is the home of domain types and pure logic shared by one feature across routes, with tests beside them.
- Staff roles are `admin` (Administrator), `organizer` and `judge`. Admin and organizer share the routes in `app/routes/organizer/`; Company settings and Organizer access are admin-only (`canManageWorkspace`).
- `app/lib/` and `app/util/` contain shared helpers. `app/lib/utils.ts` exports `cn`.
- `app/assets/` contains assets imported by source files.
- `app/app.css` is the global stylesheet and Tailwind CSS entry.
- `public/` contains static assets served from the site root.
- There is no React Router Framework Mode in this app. Do not add `@react-router/dev`, `react-router.config.ts`, `app/routes.ts`, generated `+types` imports, route-module `meta`/`links` exports, or `app/root.tsx` unless the user explicitly asks to migrate modes.

## Libraries

- Use TanStack Query (`@tanstack/react-query`) for server state.
- Use axios for HTTP requests, inside `app/services/`. Read the backend origin from `VITE_API_BASE_URL`.
- Use `react-hot-toast` for toasts, `date-fns` for dates, and `lucide-react` for icons.

## shadcn Components

- Components use the `base-nova` style on Base UI (`@base-ui/react`), not Radix. See `components.json`.
- Import them from `~/shadcn/ui/...`. Add new ones to `app/shadcn/ui/`.
- Check for an existing shadcn component before building a new primitive.

## Code Style

- Prefer simple, explicit code over cleverness. A reader should be able to tell what data is being read, transformed, and returned without reverse-engineering hidden assumptions.
- Do not use implementation shortcuts that make only a demo, fixture, or narrow happy path work. Model real behavior, then let demos use the same path.
- Keep files and functions small enough to review. Split large components, hooks, builders, and utilities by responsibility instead of allowing one file to accumulate rendering, data loading, transformation, and event handling.
- Avoid large inline expressions in JSX and business logic. Move non-trivial conditionals, display strings, class composition, filtering, sorting, and callback logic into named variables, helpers, or `handle...` functions.
- Avoid magic strings and magic numbers in logic. Hoist repeated labels, action IDs, route segments, durations, and limits into named constants.
- Keep constants close to the feature when they are feature-specific. Promote constants or utilities only after there is real reuse.
- Prefer typed unions, explicit TypeScript types, or helper functions over raw string comparisons for meaningful state.
- Keep behavior explicit. Avoid hidden coupling through loosely named flags or implicit object shapes.
- Use specific names from the current feature. Avoid generic names like `data`, `item`, `thing`, `handler`, or `utils` when a clearer name exists.
- Add comments when they explain why a decision exists, clarify semantics, or prevent a future incorrect simplification. Avoid comments that merely restate the code.
- Add JSDoc comments to functions (not component functions) with `@param` and `@return`. Keep them simple and helpful.
- Prefer braces over one-liners.
- Avoid inline function calls always use variables to handle function calls, especially when the function is non-trivial or has side effects. This makes it easier to debug and understand the flow of data.
- Prefer promise chains over async/await for data loading and event handling. Async/await is more error-prone and harder to read when multiple sequential steps are needed.

## CSS & Theming

- Always use CSS custom properties (var(--foreground), var(--muted-foreground), var(--card), var(--border), var(--identiko-primary), etc.) for colors, never hardcoded hex values. The full set of variables is defined in app/app.css.

## Form Handling

- Always guard onSave / onSubmit calls with explicit validation in handleSubmit, even when inputs have HTML5 required attributes. Bypass protection is trivial.
- Do not hand-roll per-field closure factories (useCallback((field) => (e) => ..., [])). Use the shared useFormFields hook from app/hooks/useFormFields.ts instead, and set name attributes on inputs/textarea elements to drive a single handleChange.

## React And Components

- Components should live in their own folder once they have styles, tests, helpers, or meaningful internal structure. Use the local route convention of `RouteName/index.tsx` when applicable.
- Keep route components composed from smaller components when render blocks become hard to scan.
- Keep component props typed with local `interface` definitions when props are non-trivial. Name callbacks by intent, such as `onSave`, `onSelect`, `onDismiss`, or `onComplete`.
- Use `useCallback` for callbacks passed to child components, hooks, memoized values, or effects. Keep dependency arrays complete.
- Prefer named `handle...` callbacks for non-trivial event logic instead of embedding multi-step logic inline in JSX.
- Keep presentational components focused. A component should own one clear job and delegate unrelated UI or behavior to child components or hooks.
- Keep feature-specific components, hooks, utilities, and tests near the feature. Promote code to global folders only after there is real reuse.
- Keep global document metadata, fonts, and root script tags in `index.html`.
- Keep global CSS in `app/app.css`; colocate component-specific styles in CSS module files such as `styles.module.css`.
- Prefer CSS modules for component and route styling instead of long Tailwind `className` strings in JSX. Use Tailwind sparingly for small, obvious layout tweaks or when working with existing utility-based code.
- Keep class composition readable by moving non-trivial styling decisions into named CSS module classes rather than embedding large conditional class lists inline.

## Utilities & Logic Extraction

- Keep reusable business rules and data-shaping logic out of component files so components stay focused on rendering and event wiring.
- Prefer feature-local utility modules for logic, constants, and configuration that belong to one route or feature.
- Use shared app-level utilities only for behavior that is genuinely reusable across multiple routes or features.
- Keep UI-related types close to the components they describe, and import those types into nearby logic modules when needed.
- Promote feature-local utilities to shared utilities only after there is real reuse.

## Change Workflow

- If the project is a git repository, run `git status --short` before editing and do not revert unrelated user changes.
- Keep changes scoped to the requested repository shape or feature.
- Do not edit generated output such as `dist/`, `node_modules/`, or Vite cache files.
- After code changes, run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` when feasible.
- Tests run with Vitest and live beside the code as `app/**/*.test.ts`.
- Format with `npm run format`.
- If a dev server is needed, start `npm run dev` and report the local URL.
