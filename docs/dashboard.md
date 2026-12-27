# Dashboard and admin layout

Regular users get `/dashboard`; administrators get `/admin/dashboard`. Each is redirected away from the other's area. A new `/dashboard` page calls `requireMemberPage()`, and a new `/admin` page calls `requireAdminPage()`.

Both areas share `src/features/dashboard/components/dashboard-shell.tsx`. Add a navigation item to the lists at the top of that file.

Shared pieces in `src/shared/components`:

-   `PageHeader`, `SectionHeading`, `StatCard`, `EmptyState` for page structure.
-   `DataTable` for tables (define columns as `{ header, cell }`).
-   `ActionForm` and `Field` for forms with pending, error and success states.
-   `ConfirmAction` for operations that need confirmation.
-   `StatusBadge`, `Notice`, `PageLoading`, `ErrorState`.
