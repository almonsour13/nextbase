# Nextbase

Nextbase is a reusable, full-stack application foundation built with Next.js, TypeScript, PostgreSQL, Prisma, Auth.js, and a modular architecture. It is intended to be used as a starting point for future projects.

## Requirements

- Node.js 22 LTS
- pnpm 10
- Docker Desktop (for local PostgreSQL)

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

The install lifecycle generates the Prisma Client.

### 2. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Generate an Auth.js secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Set the generated value as `AUTH_SECRET` in `.env`. Keep real environment files and secrets out of version control.

### 3. Start PostgreSQL

```bash
docker compose up -d
docker compose ps
```

The development database is exposed at `localhost:5433`. The default local credentials are defined in `docker-compose.yml` and are for local development only.

### 4. Generate and validate the Prisma Client

```bash
pnpm db:generate
pnpm db:validate
```

### 5. Create the initial database migration

After PostgreSQL is running and the schema validates:

```bash
pnpm db:migrate --name init
```

Check migration status:

```bash
pnpm db:status
```

Open Prisma Studio when needed:

```bash
pnpm db:studio
```

## Authentication

The foundation includes Auth.js with the Prisma Adapter, email/password credentials, and optional Google OAuth. See [Google OAuth setup](docs/google-oauth.md) to configure Google Cloud credentials.

- Registration validates user input and stores a salted scrypt password hash.
- Login verifies credentials without storing or logging plaintext passwords.
- Credentials sessions use Auth.js encrypted JWT cookies.
- Google sign-in and account creation are enabled when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured. OAuth accounts are stored through the Prisma Adapter; automatic email-based account linking is not enabled.
- The `/dashboard` route checks the session on the server.
- Auth.js request handlers are available at `/api/auth/*`.

Credentials authentication uses JWT sessions intentionally. Although the Prisma Adapter is configured for user persistence and future adapter-backed providers, Auth.js Credentials does not use the adapter's database session strategy.

Public routes: `/`, `/login`, and `/register`.

Protected route example: `/dashboard`. Protect future server actions and route handlers independently with server-side session and authorization checks; hiding a link or page is not a security boundary.

## Authorization

The foundation includes generic role-based authorization primitives:

- Roles and permissions are separate reusable records.
- Users can hold multiple roles; roles can grant multiple permissions.
- Permission keys are application-defined (for example, `projects.read`).
- `hasPermission`, `getUserPermissions`, and `requirePermission` provide server-side checks.
- No privileged role or default permission is assigned during registration.

See [Authorization](docs/authorization.md) for the data model, server-side usage,
error handling, and initial provisioning guidance. The RBAC foundation provides the data model, server-side enforcement helpers,
and guarded server-only services for role/permission and user-role management.
The administration UI and trusted bootstrap command are available; see [Administration](docs/admin-management.md).

## Administration

Nextbase includes protected user, role, and permission management at `/admin`. The first privileged account is provisioned through the trusted `pnpm db:bootstrap-admin` command; see [Administration](docs/admin-management.md) before running it.

## Dashboard

The authenticated `/dashboard` area includes a reusable responsive shell, account and access overview, and permission-aware navigation. See [Dashboard](docs/dashboard.md) for extension guidance.

## Backend Infrastructure

The foundation includes standardized API success/error envelopes, Zod request
validation helpers, pagination utilities, centralized Route Handler error
mapping, and structured server logging. See
[Backend Infrastructure](docs/backend-infrastructure.md) for conventions and
usage examples.

## Useful Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Generate Prisma Client and build the app |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript checks |
| `pnpm test` | Run unit and component tests |
| `pnpm test:e2e` | Run Playwright end-to-end tests |
| `pnpm check` | Run typecheck, lint, and unit/component tests |
| `pnpm db:generate` | Generate Prisma Client |
| `pnpm db:push` | Push schema to a disposable local/CI database (not production) |
| `pnpm db:validate` | Validate the Prisma schema |
| `pnpm db:format` | Format the Prisma schema |
| `pnpm db:migrate` | Create and apply a development migration |
| `pnpm db:deploy` | Apply committed migrations in deployment |
| `pnpm db:status` | Show migration status |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm db:bootstrap-admin` | Provision a trusted initial administrator (see docs) |

## Shared UI and application configuration

Reusable page headers, section headings, stat cards, and empty states are available under `src/components/shared`. Public application metadata lives in `src/config/app.ts`; validated server environment access lives in `src/config/env.ts`. See [Configuration](docs/configuration.md).

## Infrastructure extensions

The foundation includes provider-neutral storage and notification contracts, a persistent background-job record/queue boundary, and audit-event persistence. These are extension points: configure a concrete provider and worker for production. See [Storage](docs/storage.md), [Notifications](docs/notifications.md), [Jobs](docs/jobs.md), and [Audit logging](docs/audit-logging.md).

## Security and deployment

Review the [Security baseline](docs/security.md) and [Deployment checklist](docs/deployment.md) before production. GitHub Actions runs the quality pipeline on pushes and pull requests.

## Testing

Nextbase includes Vitest unit and component tests plus Playwright browser smoke tests. See [Testing](docs/testing.md) for setup, commands, environment notes, and guidance for adding tests.

## Architecture Principles

- Keep the foundation domain-agnostic; add project-specific domain models and features in the consuming application.
- Organize code by feature and keep shared infrastructure in `src/server` and shared UI/utilities in their respective shared areas.
- Enforce authentication and authorization on the server, not only in the UI.
- Validate external input at application boundaries.
- Keep secrets and environment-specific configuration out of source control.

## Developer workflow

See [Contributing](CONTRIBUTING.md) for local setup, coding conventions, and verification expectations. [Developer experience](docs/developer-experience.md) documents the repository workflow.

## Project Status

- Database and authentication: PostgreSQL, Prisma 7, Auth.js Credentials plus optional Google OAuth, scrypt password hashing, JWT sessions, and server-side session checks.
- Authorization and administration: generic RBAC, protected user/role/permission management, and trusted initial administrator provisioning.
- Backend and dashboard: standardized API contracts, validation, pagination, structured logging, responsive workspace shell, and reusable dashboard primitives.
- Testing: Vitest unit/component tests and Playwright homepage/protected-route smoke tests.
- Security and configuration: baseline response headers, environment validation, public app metadata, and deployment/security checklists.
- Storage and notifications: provider-neutral storage and delivery contracts plus persisted in-app notifications.
- Audit logging: persisted audit events and a server-side event writer.
- Background jobs: persistent job records, enqueueing, handler registration, and bounded retry processing.
- Developer experience and delivery: contribution guidance, editor defaults, pull request template, GitHub Actions quality checks, deployment guide, and template release checklist.

## Release readiness

The implementation is committed on `feature/foundation-completion`, not merged to `main`. Before using this repository as a production template, generate and commit the initial Prisma migration, run the complete local verification suite, review the security model, configure concrete storage/notification providers and a continuously running worker, and enable the GitHub Template Repository setting after human review.
