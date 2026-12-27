# Contributing to Nextbase

Nextbase is a domain-neutral application foundation. Keep reusable infrastructure generic and put consuming-application workflows in their own feature modules.

## Local setup

Follow the Getting Started section in [README](README.md). Use Node.js 22, pnpm 10, and the local PostgreSQL service. Never commit `.env`, credentials, generated secrets, or real user data.

## Before opening a pull request

Run:

```bash
pnpm db:generate
pnpm db:validate
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

For schema changes, review the generated migration and test it against a clean database. Do not use `db:push` as a production migration strategy.

## Code conventions

-   Keep route-specific UI in `src/app` and reusable feature UI in `src/features`.
-   Keep database and provider integrations server-only under `src/server/infrastructure`.
-   Validate external input at the boundary with Zod.
-   Enforce authorization in the server operation, not only in navigation or page rendering.
-   Prefer small, typed provider contracts over hard-coding a vendor into the foundation.
-   Add tests for behavior and security boundaries.
-   Follow the patterns in [Adding features](docs/development.md).
-   Record sensitive administrative changes through the audit service without storing secrets in metadata.
-   Document environment variables and provider setup when adding infrastructure.

## Pull requests

Use focused changes, explain migration and environment impacts, list verification performed, and call out any checks that could not be run. Do not claim a check passed unless it was executed.
