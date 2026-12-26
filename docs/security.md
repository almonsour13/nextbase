# Security baseline

This foundation provides security primitives, not a substitute for a deployment-specific threat model.

## Required practices

- Keep `.env*` files, secrets, signing keys, and provider credentials out of Git.
- Use HTTPS in production and set a strong, unique `AUTH_SECRET`.
- Keep Credentials sessions on JWT strategy; review session lifetime and cookie settings before production.
- Validate all untrusted input with Zod at Route Handler and Server Action boundaries.
- Authenticate and authorize every protected server action, route handler, and data access path. Navigation visibility is not authorization.
- Use least-privilege roles and review privileged assignments regularly.
- Never log passwords, tokens, cookies, authorization headers, or sensitive personal data.
- Rate-limit public authentication and other abuse-prone endpoints at the edge or through a trusted infrastructure provider.
- Configure database backups, restore drills, TLS, network restrictions, and credential rotation.
- Add CSRF/origin protections appropriate to any custom mutation endpoints; do not bypass Auth.js protections.
- Review dependency updates and run the full CI checks before deployment.

## Response and transport hardening

The Next.js configuration applies baseline security headers. Confirm that the hosting platform preserves them and add a Content Security Policy only after accounting for the scripts, fonts, and integrations used by the consuming application.

## Incident readiness

Keep audit records for sensitive administrative actions, restrict access to logs, define retention periods, and document a credential-rotation and recovery process.
