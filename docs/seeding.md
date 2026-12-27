# Demo data

`pnpm db:seed` loads roles, permissions, administrators and users for local development. Apply migrations first.

```bash
SEED_PASSWORD='choose-a-password' pnpm db:seed
```

PowerShell:

```powershell
$env:SEED_PASSWORD="choose-a-password"
pnpm db:seed
Remove-Item Env:SEED_PASSWORD
```

Every account the seed creates gets that password. It refuses to run with `NODE_ENV=production`, and against a non-local database unless `SEED_ALLOW_REMOTE=true`. Do not use it for real systems; create the first real administrator with the [bootstrap command](admin-management.md).

## Accounts

All addresses end in `@example.test`.

| Account                                               | Type          | Status    | Roles                          |
| ----------------------------------------------------- | ------------- | --------- | ------------------------------ |
| `admin`                                               | Administrator | Active    | Analyst, Publisher             |
| `operations`                                          | Administrator | Active    | Support agent, Analyst         |
| `content.admin`                                       | Administrator | Active    | Publisher                      |
| `former.admin`                                        | Administrator | Inactive  | None                           |
| `viewer`, `editor`, `publisher`, `analyst`, `support` | User          | Active    | The matching role              |
| `multi`                                               | User          | Active    | Editor, Analyst, Support agent |
| `new`                                                 | User          | Active    | None                           |
| `inactive`                                            | User          | Inactive  | Viewer                         |
| `suspended`                                           | User          | Suspended | Editor                         |
| `member01` to `member18`                              | User          | Active    | Every third one is a Viewer    |

## Changing it

Edit `prisma/seed-data.ts`. Running the seed again adds missing items and leaves existing accounts, roles and permissions as they are, but it restores any listed permission that was removed from a seeded role.
