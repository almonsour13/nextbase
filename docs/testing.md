# Testing foundation

Nextbase uses Vitest for unit and component tests and Playwright for browser-level
end-to-end smoke tests.

## Test layers

| Layer | Tool | Purpose |
| --- | --- | --- |
| Unit | Vitest | Validate schemas, password hashing, pagination, API errors, and authorization helpers. |
| Component | Vitest + Testing Library + jsdom | Verify reusable UI behavior and permission-aware navigation. |
| End-to-end | Playwright | Exercise the application through a real browser. |

## Run tests

Run the unit and component suite:

```bash
pnpm test
```

Run Vitest in watch mode during development:

```bash
pnpm test:watch
```

Install the Playwright Chromium browser once:

```bash
pnpm exec playwright install chromium
```

Run browser smoke tests:

```bash
pnpm test:e2e
```

Run browser tests with a visible browser:

```bash
pnpm test:e2e:headed
```

## Environment and database requirements

The Vitest suite is isolated from PostgreSQL. The test configuration replaces
Next.js's `server-only` marker with a test-only stub so server-side utility
modules can be unit tested without changing their production imports.

Playwright starts the Next.js development server on
`http://127.0.0.1:3000`. The current browser suite covers the public homepage,
so it does not create users or mutate database records. Playwright supplies
fallback `AUTH_SECRET` and `DATABASE_URL` values for local smoke testing;
real credentials should be supplied through the environment when needed.
The fallback database URL is not a substitute for configuring PostgreSQL
before testing database-backed workflows.

## Adding tests

- Keep unit and component tests next to the feature or infrastructure module
  they cover, using `.test.ts` or `.test.tsx`.
- Keep browser tests in `e2e/` using `.spec.ts`.
- Mock external boundaries such as Auth.js and Prisma in isolated unit tests.
- Prefer testing observable behavior and public contracts over implementation
  details.
- Never place real credentials, production data, or secrets in test fixtures.
- Add database-backed integration tests only with an isolated test database
  and an explicit reset/cleanup strategy.

The initial suite intentionally focuses on domain-neutral foundation behavior.
Project-specific features should add their own fixtures and tests when the
template is extended.
