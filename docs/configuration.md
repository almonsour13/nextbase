# Application configuration

-   `src/config/app.ts` contains non-secret application metadata safe to import in shared UI.
-   `src/config/env.ts` validates server variables through `getServerEnv()`. `src/instrumentation.ts` calls it at startup, so a bad value fails immediately with its name.
-   `.env.example` documents local development values; replace all development credentials before deployment.

Do not import server environment validation into Client Components. Call `getServerEnv()` from server-only code where validated values are required. Add new variables to both the schema and `.env.example`, and document whether each variable is public or secret.

The public `NEXT_PUBLIC_*` namespace is compiled into browser bundles. Never put secrets there.
