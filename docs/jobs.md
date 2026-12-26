# Background jobs and scheduling

The foundation defines job payload and handler contracts plus a process-local registry. Register handlers during server startup in the worker process, not from a Client Component or a request-specific module.

The registry is intentionally not a durable queue or scheduler. For production, connect a queue provider or implement a database-backed worker with atomic claiming, leases, retry/backoff, idempotency, dead-letter handling, graceful shutdown, and observability. Do not execute long-running jobs inside a Route Handler or Server Action.
