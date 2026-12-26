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

## Useful Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Generate Prisma Client and build the app |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript checks |
| `pnpm test` | Run unit and component tests |
| `pnpm test:e2e` | Run Playwright end-to-end tests |
| `pnpm db:generate` | Generate Prisma Client |
| `pnpm db:validate` | Validate the Prisma schema |
| `pnpm db:format` | Format the Prisma schema |
| `pnpm db:migrate` | Create and apply a development migration |
| `pnpm db:deploy` | Apply committed migrations in deployment |
| `pnpm db:status` | Show migration status |
| `pnpm db:studio` | Open Prisma Studio |

## Architecture Principles

- Keep the foundation domain-agnostic; add project-specific models and features in the consuming application.
- Organize code by feature and keep shared infrastructure in `src/server` and shared UI/utilities in their respective shared areas.
- Enforce authentication and authorization on the server, not only in the UI.
- Validate external input at application boundaries.
- Keep secrets and environment-specific configuration out of source control.

## Project Status

The database infrastructure phase provides the PostgreSQL development container, Prisma 7 configuration, the Auth.js-compatible adapter models, and a server-only Prisma Client singleton. Authentication, generic role-based authorization, and the remaining application infrastructure are separate implementation phases.
