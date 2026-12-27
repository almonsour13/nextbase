# Deployment checklist

## Before deployment

- Configure production PostgreSQL with TLS, backups, restricted network access, and a dedicated least-privilege database user.
- Set `DATABASE_URL`, a unique `AUTH_SECRET`, and the correct `AUTH_URL` / `APP_URL`.
- Replace all development credentials and configure the production domain and HTTPS.
- Run `pnpm db:deploy` after committing reviewed Prisma migrations.
- Build with `pnpm build` and run the quality checks in CI.
- Configure a trusted email/provider adapter if email verification or password recovery is required; those workflows are not enabled by the credentials starter.
- Configure rate limiting, monitoring, error reporting, backups, log retention, and alerting.
- Implement and test a restore procedure before accepting production data.

## Runtime processes

Run the Next.js web process separately from any background worker. A worker should register its handlers, process durable jobs, reclaim expired leases, shut down gracefully, and expose health/metrics signals. Do not treat the process-local registry as a scheduler.

## After deployment

Verify authentication callbacks and secure cookies, exercise privileged authorization paths, inspect security headers, verify database connectivity, and confirm backup/restore operations. Keep secrets in the hosting platform's secret manager, never in repository variables intended for public builds.
