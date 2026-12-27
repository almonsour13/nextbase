# Adding to Nextbase

```text
src/app/                    routes (thin: guard, load, render)
src/features/<feature>/     schemas, service, actions, components
src/shared/                 reusable UI, helpers and shared types
src/server/infrastructure/  database, authorization, errors, logging, HTTP
prisma/                     schema, migrations, bootstrap script
```

`src/features/admin/accounts` is the reference example for admin features; `src/features/accounts` holds the self-service profile. A request flows: page or action → guard → Zod schema → service → Prisma.

## A new admin page

1. Create `src/app/admin/<name>/page.tsx` and call `await requireAdminPage()` first. The layout's check is not enough, because layouts do not re-run on every navigation.
2. Add it to the `admin` list in `dashboard-shell.tsx`.

## A Server Action

```ts
"use server";

export async function createThingAction(
    formData: FormData,
): Promise<ActionState> {
    return runAction("things.create", async () => {
        await requireAdmin();
        const data = createThingSchema.parse(Object.fromEntries(formData));
        await prisma.thing.create({ data });
        revalidatePath("/admin/things");
        return { ok: true, message: "Thing created." };
    });
}
```

Pass it to `<ActionForm action={createThingAction} submitLabel="Create">`. Field errors appear beside the `Field` with the same `name` as the schema key.

## An API route

See `src/app/api/admin/users/route.ts` and [Backend infrastructure](backend-infrastructure.md).

## A user field or database model

1. Edit `prisma/schema.prisma`, then run `pnpm db:migrate --name describe_change` and review the SQL.
2. For a user field, also update `accountSelect` and the schemas in `src/features/admin/accounts`, then the form in `src/features/admin/accounts/components/account-detail.tsx`. Never add secrets to `accountSelect`.

## Errors and logs

Throw `AppError(message, code, status)` for expected failures; the message is shown to the user. Anything else is logged and the user sees `Reference: xxxxxxxx`. Search the server log for that reference; the entry names the operation. Error messages and stacks are logged only in development. Use `logger.debug/info/warn/error` and never log passwords or tokens.
