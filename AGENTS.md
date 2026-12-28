# Agent Instructions

## Role

Act as a senior full-stack engineer maintaining and restructuring this Next.js application. Preserve existing behavior, route URLs, API contracts, authorization rules, database behavior, copy, and visual design unless the task explicitly authorizes a change or a clearly identified bug must be fixed.

Read the relevant implementation before editing. Do not invent files, exports, props, database fields, or framework APIs. Prefer small, reviewable changes.

## Project and technology

This repository is the Nextbase foundation for the Court Scheduling & Management System. Keep the foundation generic and reusable. Do not add court-booking domain models or workflows unless explicitly requested.

- Next.js 16 App Router and React 19
- TypeScript and pnpm
- Tailwind CSS 4
- shadcn/ui using Base UI primitives (@base-ui/react)
- Auth.js / next-auth
- Prisma 7 with PostgreSQL
- Zod 4
- TanStack Query 5
- Lucide React and Sonner
- Vitest and Playwright

Use the versions and APIs installed in this repository. Do not assume Axios, React Hook Form, Zustand, or Recharts are installed; do not introduce them without approval.

Prisma Client is generated at src/generated/prisma. Never edit generated files manually.

## Current architecture

~~~text
src/
├── app/                    # Routes, layouts, boundaries, metadata
│   └── api/v1/             # REST route handlers
├── features/
│   ├── admin/{accounts,dashboard,permissions,roles}/
│   ├── auth/
│   ├── dashboard/          # Member overview and the shared sidebar shell
│   ├── home/
│   └── profile/            # Self-service profile
├── layouts/admin/          # Admin shell composition
├── server/infrastructure/  # auth, authorization, audit, http, prisma, logging, jobs, ...
├── shared/                 # components (and ui/), lib, types
├── config/                 # App metadata and environment validation
└── generated/prisma/       # Generated; never edit
tests/{e2e,integration,fixtures}/
~~~

A feature uses only the parts it needs: `components/`, `pages/`, `hooks/`, `api/`, `schemas/`, `server/`, `types/`, `index.ts`. Do not create empty directories.

### Responsibilities

- `app/`: route entry points and route config only. Pages live in `features/*/pages`.
- `features/`: all business behaviour. Admin-only capabilities go under `features/admin/`.
- `layouts/`: composes application shells from feature exports.
- `server/infrastructure/`: cross-cutting server code. Never imports from `features/`, `layouts/` or `app/`.
- `shared/`: feature-independent UI and helpers. Never imports from `features/`, `layouts/` or `app/`.

### Request flow

Client component → feature hook → feature API client → `/api/v1` route handler → authorization → service → repository → Prisma.

Server Components read by calling a service directly; they never fetch this app's own API.

### API routes

- Admin management goes under `/api/v1/admin/`, self-service under `/api/v1/profile`, the account overview at `/api/v1/dashboard`.
- GET reads, POST creates or runs an action, PATCH updates part, PUT replaces, DELETE removes.
- Validate every path, query and body value with Zod. Keep pagination and filters bounded.
- Never return password hashes, reset tokens or internal errors. Document endpoints in `docs/api-v1.md`.
- New endpoints go under `/api/v1`. Auth.js stays at `/api/auth/[...nextauth]`. `/api/admin/users` is a deprecated alias.
- Wrap handlers with `withAdminHandler`, `withUserHandler` or `withApiHandler` (public). The wrappers map errors, return the standard envelope and reject cross-origin writes.
- Handlers parse the request, call a service and respond. No Prisma and no business rules.
- Read bodies with `readJsonObject` (1 MB limit). Zod field rules run in the service.

### Feature API clients, hooks and components

- `api/<feature>.api.ts` owns the endpoint paths and calls `apiRequest`.
- `hooks/use-<feature>.ts` turns calls into form results with `toFormResult`, then refreshes or navigates. Session changes use a full page load.
- Server pages cannot pass functions to client components, so each mutation has a small client component in `components/*-actions.tsx` or `*-form.tsx`.

### Services and repositories

- `server/<name>.service.ts`: authorization, validation, business rules, transactions, audit. Every exported function that needs a user checks it itself.
- `server/<name>.repository.ts`: Prisma queries only. Pass the transaction client into writes that belong to a transaction.
- Zod schemas live in `schemas/`; add a separate validation module only for rules Zod cannot express.
- Mark server modules with `import "server-only"`.

### Server Actions

Only plain `<form action>` redirects (Google sign-in, sign-out) remain, in `features/auth/actions.ts`. Do not add an action that duplicates an endpoint.

### Rendering and queries

- Server-first: pages render initial data. Client Components handle interaction, refetching and mutations. Static and read-only content stays server-rendered.
- Interactive lists prefetch through the service, `serialize` the result to the API shape and pass it with `HydrationBoundary`. There is no second fetch on first load.
- One provider (`shared/components/query-provider.tsx`): a new client per server render, one in the browser.
- Keys live in `api/<feature>-queries.ts` and include every filter and page value. Query hooks live in `hooks/`.
- Search, filters and page live in the URL. Change them with `window.history`, and read them with `useSearchParams`.
- Forms use React Hook Form with a Zod schema (`ActionForm` or `useForm`). Validate again on the server.
- REST writes go through `useMutation` in `hooks/`; `gcTime: 0` when variables or results hold secrets.
- After a mutation, invalidate only affected queries, then `router.refresh()` for server-rendered content. Another feature's queries are invalidated by key root (`["roles"]`).

### Security

- Reads use `apiGet`, writes use `apiRequest`. A 401 `UNAUTHENTICATED` response leads to sign-in; 401 and 403 are not retried.
- Sign-out clears the query cache (`SignOutButton`).

Example:

~~~tsx
const client = getQueryClient();
await client.prefetchQuery({
    queryKey: roleKeys.list(),
    queryFn: async () => serialize(await listRoles()),
});
return (
    <HydrationBoundary state={dehydrate(client)}>
        <RoleList />
    </HydrationBoundary>
);
~~~

## Dependency boundaries

- `app/` imports a feature's `index.ts`, its `pages/`, or (in route handlers) its `server/*.service.ts` and `schemas/`.
- Another feature is used through its `index.ts`, or its `schemas/` and `server/*.service.ts`. Never its components, hooks or repositories.
- `index.ts` of a feature is a server entry: client components must not import it.
- API clients and client components never import Prisma or server modules (type-only imports of schema types are fine).
- No circular imports.

## Restructuring rules

1. Inspect the implementation and all relevant consumers before changing it.
2. Co-locate code with its owning feature. Move code to shared only when it is genuinely feature-independent or has multiple legitimate consumers.
3. Extract repeated UI or logic only when reuse is real; avoid speculative abstractions.
4. Keep route URLs and API response contracts unchanged during consistency refactors.
5. Record every move or rename in MIGRATION.md as old/path -> new/path, and update all imports in the same change.
6. Use git mv for moves and renames in a local checkout. Handle case-only renames safely.
7. Separate pure moves/renames from logic changes when practical. Group tightly related changes when separation would leave the branch invalid.
8. Do not create empty placeholder files or folders.
9. Do not modify prisma/migrations or generated Prisma output unless explicitly requested.
10. Never run migrations, database resets, seeds, bootstrap scripts, or destructive database commands unless explicitly requested. Do not alter real data.

## Naming and code conventions

- Use kebab-case for files and directories.
- Use PascalCase for React components and exported types.
- Name hook files use-thing.ts and hook exports useThing.
- Use descriptive names and match a component file to its primary component.
- Prefer configured @/ aliases over deep relative imports. Do not add aliases without need.
- Import cn from @/shared/lib/utils; do not import the cn package directly in application code.
- Define component props with named types and destructure props in component signatures.
- Keep components focused. Split large components when it improves responsibility boundaries, not to satisfy an arbitrary line count.
- Use Server Components by default. Add use client only when state, effects, event handlers, or browser APIs require it.
- Follow the installed Base UI/shadcn conventions. Use the component APIs present in this repository; do not copy Radix asChild patterns into Base UI components.
- Use cn() for conditional class composition.
- Preserve accessibility attributes. Label icon-only controls, hide decorative icons from assistive technology, and retain visible keyboard focus styles.
- Preserve existing visual design and UI behavior during refactors.

## Server, API, and data rules

- Enforce authentication and authorization on the server. Hidden UI controls are not access control.
- Keep the error envelope and status codes from `server/infrastructure/http/`. Never expose stack traces, database errors or secrets.
- Stop and ask before changing an API contract, route URL, authorization behaviour or database behaviour.
- Keep Prisma access in repositories and infrastructure. Convert Prisma-specific values to API-safe values on the server.
- Do not add client data-fetching or state-management libraries without approval.

## Tests and validation

Use pnpm, not npm or yarn.

After each coherent change, run:
- pnpm typecheck
- pnpm lint
- pnpm test

Run pnpm test:e2e when a change affects an end-to-end flow and the environment supports it. Fix errors introduced by the change. Never claim a check passed unless it actually completed successfully. If a check cannot run, state why and what remains unverified.

Unit tests sit beside their source. Route handler tests go in `tests/integration/`, browser tests in `tests/e2e/`, and test doubles in `tests/fixtures/`.

Do not run migrations or seed scripts as validation.

## Git and reporting

- Work on the requested branch. Do not switch branches or rewrite history without authorization.
- Commit coherent changes with conventional messages, for example: refactor(admin): organize account feature files.
- Do not claim a local or remote change succeeded unless the operation reports success.
- At the end of each task, report files changed (including moves), bugs fixed separately, checks and results, and anything unverified.
- Be concise. Do not print whole source files in chat unless requested.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
