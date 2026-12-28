# Adding to Nextbase

`AGENTS.md` has the folder structure and dependency rules. `src/features/admin/roles` is a compact reference feature.

## A new admin page

1. Put the page in `src/features/admin/<name>/pages/` and call `await requireAdminPage()` first. The layout's check is not enough, because layouts do not re-run on every navigation.
2. Add a thin route in `src/app/admin/<name>/page.tsx`.
3. Add it to the `admin` list in `dashboard-shell.tsx`.

## A new operation

1. `schemas/`: the Zod schema.
2. `server/`: a repository query and a service function that calls `requireAdmin()`, parses the input and applies the rules.
3. `src/app/api/v1/.../route.ts`:

```ts
export const POST = withAdminHandler(async (request) =>
    apiSuccess(await createThing(await readJsonObject(request)), {
        status: 201,
    }),
);
```

4. `api/`: a method that calls `apiRequest("POST", "/api/v1/things", input)`.
5. `hooks/`: wrap it in `useMutation` and `toFormResult`, invalidate the affected queries, then `router.refresh()`.
6. `components/`: pass the hook to `<ActionForm>` or `<ConfirmAction>`. Field errors appear beside the `Field` with the same `name` as the schema key.

## A user field or database model

1. Edit `prisma/schema.prisma`, then run `pnpm db:migrate --name describe_change` and review the SQL.
2. For a user field, also update `accountSelect` and the schema, repository and service in `src/features/admin/accounts`, then the form in `src/features/admin/accounts/pages/account-detail-page.tsx`. Never add secrets to `accountSelect`.

## Errors and logs

Throw `AppError(message, code, status)` for expected failures; the message is shown to the user. Anything else is logged and the user sees `Reference: xxxxxxxx`. Search the server log for that reference; the entry names the operation. Error messages and stacks are logged only in development. Use `logger.debug/info/warn/error` and never log passwords or tokens.
