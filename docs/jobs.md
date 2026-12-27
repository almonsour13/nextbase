# Background jobs and scheduling

The foundation includes a PostgreSQL-backed job record and queue boundary in `src/server/infrastructure/jobs`. Use `enqueueJob` from trusted server workflows, register named handlers in the worker process, and call `processNextJob` from a dedicated worker loop. The processor atomically claims a pending record, increments its attempt count, applies bounded exponential retry delay, and records a terminal failure without persisting raw exception messages.

The handler registry is process-local; register handlers each time the worker starts. The queue processor intentionally handles one job per call and is not a scheduler or a continuously running worker. A production worker must add:

-   a polling/queue wake-up strategy and graceful shutdown;
-   lease renewal and safe recovery of abandoned `RUNNING` jobs;
-   idempotent handlers because a worker can crash after an external side effect;
-   dead-letter inspection, metrics, and alerting;
-   concurrency limits and per-job timeout policy.

Do not execute long-running jobs inside a Route Handler or Server Action. The web application should enqueue work and return promptly.
