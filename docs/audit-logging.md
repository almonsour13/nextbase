# Audit logging

Sensitive role and permission administration operations are recorded in the same database transaction as their state change through the shared authorization management services. Events include role and permission creation, updates, deletion, grants/revocations, and user-role assignments/removals.

Use `recordAuditEvent` for additional sensitive workflows. Audit metadata must be minimal and must never contain passwords, access tokens, session cookies, payment credentials, or full request bodies.

Define retention, access controls, export, and deletion policies for the deployment. Audit records are not a replacement for application logs or database backups.
