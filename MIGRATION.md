# Migration: feature-first structure

## Moved files

~~~text
src/auth.ts -> src/server/infrastructure/auth/auth.ts
src/features/auth/authenticate.ts -> src/server/infrastructure/auth/authenticate.ts
src/features/auth/session.ts -> src/server/infrastructure/auth/session.ts
src/features/auth/password.ts -> src/server/infrastructure/auth/password.ts
src/features/auth/password.test.ts -> src/server/infrastructure/auth/password.test.ts
src/features/auth/authentication.test.ts -> src/server/infrastructure/auth/authentication.test.ts
src/features/auth/password-reset.ts -> src/server/infrastructure/auth/password-reset.ts
src/features/auth/reset-sender.ts -> src/features/auth/server/reset-sender.ts
src/features/auth/schemas.ts -> src/features/auth/schemas/auth.schema.ts
src/features/auth/schemas.test.ts -> src/features/auth/schemas/auth.schema.test.ts
src/features/admin/accounts/schemas.ts -> src/features/admin/accounts/schemas/account.schema.ts
src/features/admin/accounts/service.ts -> src/features/admin/accounts/server/account.service.ts
src/features/admin/accounts/service.test.ts -> src/features/admin/accounts/server/account.service.test.ts
src/features/admin/accounts/components/new-account.tsx -> src/features/admin/accounts/pages/new-account-page.tsx
src/features/admin/accounts/components/account-list.tsx -> src/features/admin/accounts/pages/account-list-page.tsx
src/features/admin/accounts/components/account-detail.tsx -> src/features/admin/accounts/pages/account-detail-page.tsx
src/features/accounts/components/my-account.tsx -> src/features/profile/components/my-account.tsx
src/server/infrastructure/http/errors.ts -> src/server/infrastructure/http/errors/index.ts
src/server/infrastructure/http/errors.test.ts -> src/server/infrastructure/http/errors/errors.test.ts
src/server/infrastructure/http/response.ts -> src/server/infrastructure/http/responses/index.ts
src/server/infrastructure/http/route-handler.ts -> src/server/infrastructure/http/handlers/index.ts
src/server/infrastructure/http/validation.ts -> src/server/infrastructure/http/handlers/validation.ts
src/app/api/admin/users/route.ts -> src/app/api/v1/admin/accounts/route.ts
e2e/account-management.spec.ts -> tests/e2e/account-management.spec.ts
e2e/authentication.spec.ts -> tests/e2e/authentication.spec.ts
e2e/homepage.spec.ts -> tests/e2e/homepage.spec.ts
tests/mocks/server-only.ts -> tests/fixtures/server-only.ts
~~~

## Split or replaced

| Before | After |
| --- | --- |
| `features/admin/*/actions.ts` | `app/api/v1/**`, `features/admin/*/{api,hooks,components}` |
| `features/accounts/profile-actions.ts` | `PATCH /api/v1/profile`, `features/profile` |
| `features/auth/actions.ts` (all but Google sign-in and sign-out) | `POST /api/v1/auth/*`, `features/auth/server/auth.service.ts` |
| `server/infrastructure/authorization/management.ts` | role and permission services, repositories, schemas; `audit/with-audit.ts` |
| `server/infrastructure/actions/run-action.ts` | `http/errors` (server) and `shared/lib/api-client.ts` (client) |
| Field schemas in `features/auth/schemas.ts` | `shared/lib/validation.ts` |

## API

`GET /api/admin/users` still works; new code uses `GET /api/v1/admin/accounts` (`accountRole` defaults to `USER`).

Two API error messages changed to match the wording forms already showed (Prisma `P2025` and `P2003`), and write conflicts now return 409 instead of 500.

## Import aliases

`@/components/shared/*`, `@/components/ui/*`, `@/lib/*` and `@/types/*` were removed. Use `@/shared/...`.

## Server-first hybrid rendering

- Account, role and permission lists are prefetched on the server, hydrated, and refetched through `/api/v1` with TanStack Query.
- Account filters and permission search update the URL without a server navigation.
- `GET /api/v1/admin/permissions` now also returns `_count.roles` (additive).
- The dashboards are unchanged: they are read-only and stay server-rendered.

Remaining:

- Run the Playwright tests against a disposable database.
- Detail pages and profile forms still refresh through `router.refresh()`.
- Administrators can assign application roles to themselves. No code calls `requirePermission()` yet; decide on a rule before one does.

## UI consistency pass

- src/shared/components/input-class.ts -> src/shared/components/native-select.tsx (text inputs now use ui/input)

## UI/UX improvement pass

Done: F1–F6, D1–D6, U1, U2, U4–U10 and the page redesigns listed in the change set.
Account list URLs and `GET /api/v1/admin/accounts` accept optional `sort`, `dir` and `size`.
`GET /api/v1/admin/permissions` also returns the roles using each permission.

Not done:

- N4, N5 and N6 are not built. D7, N1, N2, N3 and N7 are done (N2 adds a migration).
- Role editing stays a dialog as well as a page; U3 asks for the page only.
- No separate `Sheet`, `Table` or `Pagination` component: the drawer uses Base UI Dialog and tables use `DataTable`.
- The unsaved-change prompt does not cover the browser back button.
- Browser checks used Chromium only: axe at 375px and 1440px, overflow at five widths. No manual keyboard or screen-reader pass.
- The dashboard does not yet show recent activity from the activity log.
