# Dashboard foundation

Nextbase provides a reusable authenticated workspace at `/dashboard`.

## Structure

- `src/app/dashboard/layout.tsx` authenticates the request, reads current role
  assignments and effective permissions, and composes the shared shell.
- `src/features/dashboard/components/dashboard-shell.tsx` provides the
  responsive desktop sidebar, mobile navigation, account identity, and sign-out.
- `src/app/dashboard/page.tsx` renders a domain-neutral account overview.

The dashboard shell is a Server Component. Navigation visibility is based on
current database permissions, not stale role claims embedded in the JWT.

## Extending the dashboard

Add application-specific routes beneath `src/app/dashboard` and reusable
presentation components beneath `src/features/dashboard/components`. Keep
business data and domain workflows in their own feature modules.

When adding a navigation item, ensure its destination performs its own
server-side authentication and authorization checks. Hiding a navigation link
does not protect the destination.

The overview intentionally displays account and access information only. It
does not assume a project-specific concept such as sales, bookings, inventory,
or tasks.
