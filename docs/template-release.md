# Template preparation and release

Before marking a snapshot as a reusable template:

1. Confirm the repository contains no secrets, personal data, test exports, or project-specific records.
2. Run install, Prisma generation/validation, migrations against a clean database, typecheck, lint, unit tests, browser tests, and production build.
3. Review the generated Prisma migration history and ensure all schema changes are committed.
4. Confirm the initial administrator bootstrap process works on a clean deployment and cannot be triggered through a public endpoint.
5. Verify all protected routes, server actions, and API handlers enforce authorization independently of navigation visibility.
6. Review README, environment variable documentation, security notes, storage and notification provider setup, and deployment checklist.
7. Create a tagged release only after CI is green and a human has reviewed the security and migration changes.
8. Enable GitHub Template Repository in repository settings after the release candidate is accepted.

A template consumer should create a new repository from the template, replace the application name/metadata, configure secrets and database, generate and apply migrations, provision the first administrator, and add domain-specific modules in their own feature folders.

Do not promise that optional adapters are ready for production until a concrete provider implementation and its integration tests have been added.
