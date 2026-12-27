# Authorization

There are two layers. Most applications only need the first.

## 1. Account type: `ADMIN` or `USER`

`User.accountRole` decides who can use `/admin` and administrative operations. All checks are in `src/server/infrastructure/authorization/guards.ts`:

| Guard                 | Use in                         | On failure                                 |
| --------------------- | ------------------------------ | ------------------------------------------ |
| `requireUserPage()`   | pages, layouts                 | redirect to `/login`                       |
| `requireAdminPage()`  | admin pages, layouts           | redirect to `/login` or `/dashboard`       |
| `requireMemberPage()` | `/dashboard` pages, layout     | redirect to `/login` or `/admin/dashboard` |
| `requireUser()`       | Server Actions, Route Handlers | 401                                        |
| `requireAdmin()`      | Server Actions, Route Handlers | 401 or 403                                 |

The account type and status are read from the database on each request, so changes apply immediately. Hiding a link is never the security boundary: call a guard in every page and operation.

## 2. Optional application roles and permissions

`Role`, `Permission` and their join tables give finer access to **your own features**, for example `reports.export`. Manage them under `/admin/roles` and `/admin/permissions`. A role's name, description and permissions are edited on one screen. Each permission has a `category` (its module, such as Dashboard) used for grouping; you can change its name, category and description, but not its key. Creating a permission only registers it: it has an effect once your code checks it. Check permissions with `requirePermission("reports.export")` from `authorization/permissions.ts`. They never grant administrator access, and `ADMIN` does not implicitly hold them.

`users.manage` and `roles.manage` used to control the admin area and no longer do. The `account_access` migration made everyone who held either one an `ADMIN`.
