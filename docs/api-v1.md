# Versioned REST API

All application REST endpoints use the `/api/v1` prefix and the shared JSON envelope:

- Success: `{ "success": true, "data": ..., "meta"?: ... }`
- Failure: `{ "success": false, "error": { "code": "...", "message": "..." }, "requestId"?: "..." }`

Admin endpoints require an active administrator session. Profile endpoints require an active signed-in account. Sessions are managed by Auth.js under `/api/auth/[...nextauth]`. Writes from another origin are rejected, and request bodies are limited to 1 MB.

## Admin accounts

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/v1/admin/accounts?accountRole=USER&page=1&q=&status=` | List accounts (defaults to USER) |
| POST | `/api/v1/admin/accounts` | Create an account |
| GET | `/api/v1/admin/accounts/:accountId` | Read an account |
| PATCH | `/api/v1/admin/accounts/:accountId` | Update name/email, status, and/or account role |
| DELETE | `/api/v1/admin/accounts/:accountId` | Delete an eligible user account |
| POST | `/api/v1/admin/accounts/:accountId/reset-link` | Create a one-hour password reset link |
| POST | `/api/v1/admin/accounts/:accountId/roles` | Assign an application role; JSON body: `{ "roleId": "..." }` |
| DELETE | `/api/v1/admin/accounts/:accountId/roles` | Remove an application role; JSON body: `{ "roleId": "..." }` |

Account list responses include pagination metadata. Account records never include password hashes.

## Roles

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/v1/admin/roles` | List roles and assignment counts |
| POST | `/api/v1/admin/roles` | Create a role; accepts optional `permissionIds` |
| GET | `/api/v1/admin/roles/:roleId` | Read a role and its permissions |
| PUT | `/api/v1/admin/roles/:roleId` | Replace role details and permission assignments |
| DELETE | `/api/v1/admin/roles/:roleId` | Delete a role |

Role replacement body: `{ "name": "...", "description": "...", "permissionIds": ["..."] }`.

## Permissions

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/v1/admin/permissions` | List permissions with their role counts, ordered by category and name |
| POST | `/api/v1/admin/permissions` | Create a permission |
| GET | `/api/v1/admin/permissions/:permissionId` | Read a permission |
| PUT | `/api/v1/admin/permissions/:permissionId` | Update permission details |
| DELETE | `/api/v1/admin/permissions/:permissionId` | Delete a permission |

Permission keys are immutable after creation because application authorization checks reference them.

## Self-service and dashboard

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/v1/profile` | Read the current account's safe profile fields |
| PATCH | `/api/v1/profile` | Update the current account name |
| GET | `/api/v1/dashboard` | Read administrator account overview metrics |

## Authentication

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/v1/auth/login` | Sign in; sets the session cookie |
| POST | `/api/v1/auth/register` | Create a user account |
| POST | `/api/v1/auth/forgot-password` | Request a reset link |
| POST | `/api/v1/auth/reset-password` | Set a password with a reset token |
| POST | `/api/v1/auth/change-password` | Change password; signed-in only, ends all sessions |

## Clients

The forms use these endpoints through each feature's `api/` module. `GET /api/admin/users` is deprecated and kept for existing consumers.
