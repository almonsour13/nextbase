# Authentication and sessions

Auth.js with email/password and optional Google sign-in (see [Google OAuth](google-oauth.md)).

| Concern                             | Where                                 |
| ----------------------------------- | ------------------------------------- |
| Auth.js setup and callbacks         | `src/server/infrastructure/auth/auth.ts`                         |
| Password check and login rate limit | `src/server/infrastructure/auth/authenticate.ts`   |
| Session validation                  | `src/server/infrastructure/auth/session.ts`        |
| Register, login, password actions   | `src/features/auth/server/auth.service.ts`        |
| Reset tokens                        | `src/server/infrastructure/auth/password-reset.ts` |

## Sessions

Sessions are encrypted JWT cookies (HttpOnly, SameSite=Lax, Secure on HTTPS; Auth.js defaults) lasting 7 days. Every session read checks the database, so a session ends when the account is deleted, deactivated or suspended, or its `sessionVersion` changes (password change or reset, deactivation, suspension).

Signing out clears the cookie in that browser only. It does not revoke a copy of the token; changing the password does.

## Password recovery

Reset links are single-use, last one hour, and only their SHA-256 hash is stored.

-   An administrator can create a link on any account's page and share it securely.
-   Self-service (`/forgot-password`) needs a delivery function. In `pnpm dev` the link is printed to the terminal. **In production it is off** until `getResetLinkSender()` in `src/features/auth/server/reset-sender.ts` returns a function that emails the link.

## Rate limits

Login, registration, password change and reset are limited **in process memory**. Each server instance counts separately and restarts clear the counts. Use a shared store or edge limiting for multi-instance or serverless deployments. Client IPs come from `X-Forwarded-For`, so run behind a proxy that overwrites it.

## Limits to know about

-   Registration says when an email is already registered.
-   There is no email verification, multi-factor authentication or account self-deletion.

## Temporary passwords

An account created by an administrator must change its password at first sign-in (`/change-password`). Until then, pages redirect there and administrator APIs return 403. Existing accounts are unaffected.

## Email verification

With `RESEND_API_KEY` and `EMAIL_FROM` set, registration emails a 24-hour, single-use link, and My account can resend it. Verification is informational: unverified accounts can still sign in. Without email configured, nothing is shown or sent.
