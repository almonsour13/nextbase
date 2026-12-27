# Administration

## First administrator

Run from a trusted shell that can reach the database, after `pnpm db:deploy`:

```bash
BOOTSTRAP_ADMIN_CONFIRM=I_UNDERSTAND \
BOOTSTRAP_ADMIN_EMAIL=owner@example.com \
BOOTSTRAP_ADMIN_PASSWORD='choose-a-long-password' \
pnpm db:bootstrap-admin
```

PowerShell:

```powershell
$env:BOOTSTRAP_ADMIN_CONFIRM="I_UNDERSTAND"
$env:BOOTSTRAP_ADMIN_EMAIL="owner@example.com"
$env:BOOTSTRAP_ADMIN_PASSWORD="choose-a-long-password"
pnpm db:bootstrap-admin
Remove-Item Env:BOOTSTRAP_ADMIN_*
```

An existing account with that email is promoted; its password changes only if you supply one. `BOOTSTRAP_ADMIN_NAME` is optional. The command refuses to run while another active administrator exists, so it also serves as lockout recovery. Do not keep these values in `.env`.

## Pages

| Page                                 | Purpose                                                      |
| ------------------------------------ | ------------------------------------------------------------ |
| `/admin/dashboard`                   | Account totals and newest accounts (`/admin` redirects here) |
| `/admin/users`                       | Search, filter, create and edit users                        |
| `/admin/admins`                      | The same for administrators                                  |
| `/admin/account`                     | Your own name and password                                   |
| `/admin/roles`, `/admin/permissions` | Optional [application permissions](authorization.md)         |

## Account status

`ACTIVE` can sign in. `INACTIVE` (switched off) and `SUSPENDED` (blocked) cannot, and existing sessions end. They behave the same; the label records why.

## Safeguards

-   Administrators cannot change their own status or type, or delete themselves. The change transaction re-checks the actor, so two administrators cannot disable each other at once.
-   An administrator must be demoted before deletion.
-   Deleting a user permanently removes their linked accounts, role assignments and notifications. Audit events remain, without the actor reference. Deactivate instead if you need to keep the record.
-   Account changes are written to `AuditEvent`.

The rules live in `src/features/admin/accounts/server/account.service.ts`.
