# Authorization (RBAC)

Nextbase provides a domain-neutral role-based access control model. It does not
create application-specific roles or permissions automatically.

## Data model

- `Role`: a reusable named role with a unique machine-readable `key`.
- `Permission`: a uniquely keyed capability, independent of any role.
- `UserRole`: assigns one or more roles to a user.
- `RolePermission`: grants permissions to a role.

The composite keys prevent duplicate assignments. Deleting a role or permission
cascades only its join records; it does not delete users or other roles.

## Permission keys

Use stable, resource/action keys in the consuming application, for example
`projects.read`, `projects.create`, or `users.manage`. These are examples,
not permissions seeded by Nextbase. Keep keys lowercase and consistent.

A user receives the union of permissions granted by all assigned roles.
There is no implicit administrator, wildcard permission, or default role.

## Server-side checks

Use `hasPermission(userId, permissionKey)` for a boolean check,
`getUserPermissions(userId)` to inspect effective permissions, and
`requirePermission(permissionKey)` at the beginning of protected Server
Actions and Route Handlers.

`requirePermission` reads the signed-in user from Auth.js and checks current
database assignments. It throws:

- `AuthenticationRequiredError` when no authenticated user exists.
- `PermissionDeniedError` when the user lacks the requested permission.

Translate these into HTTP 401 and 403 responses in Route Handlers. For page
requests, redirect unauthenticated users to login and render an access-denied
state for authenticated users without permission. Never rely on hidden links,
client-side checks, or middleware alone as the authorization boundary.

## Guarded management services

`src/server/infrastructure/authorization/management.ts` provides server-only
services to create roles and permissions, grant/revoke role permissions, and
assign/remove user roles. These functions enforce `roles.manage` or
`users.manage` themselves; callers must not bypass them with direct client
database access.

The functions accept identifiers rather than trusting client-supplied role
objects. Validate any surrounding form or API input at its boundary as well.

## Provisioning

The foundation intentionally does not grant a privileged role during public
registration. Before enabling protected administrative workflows, provision
the initial role, permissions, and trusted operator assignment through a
controlled setup/seed process. Do not expose an unauthenticated role-assignment
endpoint. Add application-specific roles and permission keys in the consuming
project rather than hardcoding them in this foundation.

The role and permission tables are not yet accompanied by an administration
UI or bootstrap command; the management services are available, while a management UI and bootstrap command remain future work.
