# Nextbase

Nextbase is a reusable, full-stack application foundation built with Next.js, TypeScript, PostgreSQL, Prisma, Auth.js, and a modular architecture. It is intended to be used as a starting point for future projects.

## Requirements

-   Node.js 22 LTS
-   pnpm 10
-   Docker Desktop (for local PostgreSQL)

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

### 5. Apply migrations and create the first administrator

```bash
pnpm db:deploy
```

Then run the [administrator bootstrap](docs/admin-management.md), or load [demo data](docs/seeding.md) for local development, and start the app with `pnpm dev`.

**Already have a database created with `db push`?** Back it up, mark the baseline as applied, then deploy:

```bash
pnpm exec prisma migrate resolve --applied 20261227000000_init
pnpm db:deploy
```

This assumes the database matches the previous schema. If you created your own local init migration, reconcile it with the committed one first.

## What is included

-   [Authentication](docs/authentication.md): email/password, optional Google, password change and reset, revocable sessions.
-   [Authorization](docs/authorization.md): `ADMIN` / `USER`, plus optional roles and permissions for your features.
-   [Administration](docs/admin-management.md): user and administrator management with search, filters and safeguards.
-   [Dashboard](docs/dashboard.md): shared responsive layout, tables, forms and confirmation dialogs.
-   [Adding features](docs/development.md) and [backend conventions](docs/backend-infrastructure.md).
-   Extension points without a concrete provider: [storage](docs/storage.md), [notifications](docs/notifications.md), [jobs](docs/jobs.md), [audit logging](docs/audit-logging.md).

## Useful Commands

| Command                   | Description                                                    |
| ------------------------- | -------------------------------------------------------------- |
| `pnpm dev`                | Start the Next.js development server                           |
| `pnpm build`              | Generate Prisma Client and build the app                       |
| `pnpm lint`               | Run ESLint                                                     |
| `pnpm typecheck`          | Run TypeScript checks                                          |
| `pnpm test`               | Run unit and component tests                                   |
| `pnpm test:e2e`           | Run Playwright end-to-end tests                                |
| `pnpm check`              | Run typecheck, lint, and unit/component tests                  |
| `pnpm db:generate`        | Generate Prisma Client                                         |
| `pnpm db:push`            | Push schema to a disposable local/CI database (not production) |
| `pnpm db:validate`        | Validate the Prisma schema                                     |
| `pnpm db:format`          | Format the Prisma schema                                       |
| `pnpm db:migrate`         | Create and apply a development migration                       |
| `pnpm db:deploy`          | Apply committed migrations in deployment                       |
| `pnpm db:status`          | Show migration status                                          |
| `pnpm db:studio`          | Open Prisma Studio                                             |
| `pnpm db:seed`            | Load demo accounts, roles and permissions (local only)         |
| `pnpm db:bootstrap-admin` | Provision a trusted initial administrator (see docs)           |

## Testing and deployment

See [Testing](docs/testing.md), [Configuration](docs/configuration.md), the [Security baseline](docs/security.md) and the [Deployment checklist](docs/deployment.md).

## Troubleshooting

| Symptom                                            | Check                                                                 |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| `Invalid server environment: ...` at startup       | The named variable in `.env`                                          |
| Database connection refused                        | `docker compose ps`; the port is 5433                                 |
| "column does not exist" after updating             | `pnpm db:deploy`, then `pnpm db:generate`                             |
| `UntrustedHost` with `pnpm start`                  | Set `AUTH_URL`                                                        |
| Typecheck cannot find `PageProps` or `LayoutProps` | Run `pnpm typecheck`, which generates route types first               |
| Locked out of administration                       | Run the bootstrap command (works when no active administrator exists) |
| An error shows `Reference: ...`                    | Search the server log for it                                          |

## Contributing

See [Contributing](CONTRIBUTING.md) and [Developer experience](docs/developer-experience.md).
