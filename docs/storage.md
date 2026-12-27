# File and media storage

The storage contract lives in `src/server/infrastructure/storage/adapter.ts`. Implement `StorageAdapter` for the provider selected by the consuming application and inject it into server-side workflows.

The contract intentionally does not select a cloud vendor or persist provider credentials. A production adapter should enforce:

-   server-only credentials and private buckets by default;
-   generated object keys rather than trusting user filenames;
-   content-type, size, and extension validation;
-   malware scanning where uploads are untrusted;
-   signed, short-lived download URLs for private objects;
-   lifecycle and retention policies; and
-   authorization before upload, read, or delete operations.

Do not expose a storage provider secret or unrestricted bucket URL to a Client Component.
