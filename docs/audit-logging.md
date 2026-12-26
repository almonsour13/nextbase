# Audit logging

Use `recordAuditEvent` after successful sensitive state changes such as role assignment, permission changes, account suspension, or administrative configuration updates.

Audit metadata must be minimal and must never contain passwords, access tokens, session cookies, payment credentials, or full request bodies. Define retention, access controls, export, and deletion policies for the deployment. Audit records are not a replacement for application logs or database backups.
