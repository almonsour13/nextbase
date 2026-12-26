# Administration

Nextbase includes a reusable administration area at `/admin`.

## Access model

The administration layout checks the current Auth.js session and reads current
database permissions before rendering navigation. It exposes only sections the
signed-in user can access:

- `users.manage`: user directory, search, pagination, and role assignments.
- `roles.manage`: role and permission registry, role editing, and permission grants.

Each Server Action calls a server-only authorization management service. The
service repeats the permission check; a hidden navigation item is never treated
as an authorization boundary.

## First administrator setup

Public registration does not grant roles. Provision the first administrator
only from a trusted local or deployment shell with database access.

1. Start the application database and apply the initial Prisma migrations.
2. Register the intended operator account through the normal registration flow.
3. Set the following values in the trusted shell environment. Do not commit
   these values to source control or expose them in a public browser form.

```powershell
$env:BOOTSTRAP_ADMIN_EMAIL = "operator@example.com"
$env:BOOTSTRAP_ADMIN_ROLE_KEY = "platform.owner"
$env:BOOTSTRAP_ADMIN_ROLE_NAME = "Platform owner"
$env:BOOTSTRAP_ADMIN_CONFIRM = "I_UNDERSTAND"
pnpm db:bootstrap-admin
```

The command also requires the normal `DATABASE_URL`. It fails if the account
does not already exist. It creates or updates the requested role, ensures the
two management permissions (`users.manage` and `roles.manage`) exist, grants
both permissions to the role, and assigns the role to the selected account.
The operation runs in a database transaction and can be safely repeated for
the same operator and role key. If that role key is already assigned to any
other account, the command stops instead of granting those accounts access.

The role key and display name are configurable; Nextbase does not seed a
hardcoded `ADMIN` role. The two permission keys are the foundation's
management capabilities used by its administration screens.

Treat the bootstrap command as privileged infrastructure tooling. Anyone who
can run it with database credentials can provision administrative access.
Unset the variables after use:

```powershell
Remove-Item Env:BOOTSTRAP_ADMIN_EMAIL
Remove-Item Env:BOOTSTRAP_ADMIN_ROLE_KEY
Remove-Item Env:BOOTSTRAP_ADMIN_ROLE_NAME
Remove-Item Env:BOOTSTRAP_ADMIN_CONFIRM
```

## Management safeguards

- Management permissions cannot be deleted from the permission registry.
- A role carrying either core management permission cannot be deleted until
  those permissions have been removed.
- Removing an assignment or revoking a management permission is rejected when
  it would leave no other account with that management capability.
- Deleting a regular role removes its join records but does not delete users.
- Permission and role keys should be treated as stable identifiers after
  application code begins checking them.

These safeguards reduce accidental lockout. They do not replace operational
controls such as database backups, restricted production access, and a
documented recovery process.
