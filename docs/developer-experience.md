# Developer experience

-   Use Node.js 22 and pnpm 10 as declared in the project requirements.
-   `.editorconfig` provides consistent indentation and line endings.
-   `CONTRIBUTING.md` documents local setup, code boundaries, verification, and pull request expectations.
-   The pull request template asks contributors to report migration, environment, security, and test impacts.
-   Keep feature work domain-neutral until a consuming project defines its domain requirements.

Useful verification sequence:

```bash
pnpm db:generate
pnpm db:validate
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

CI applies migrations with `pnpm db:deploy`. Use `pnpm db:push` only for disposable local/CI databases. Production and shared environments must use reviewed, committed Prisma migrations through `pnpm db:deploy`.
