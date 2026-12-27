import Link from "next/link";

export default function NotFound() {
    return (
        <main className="mx-auto max-w-md space-y-3 px-6 py-16 text-center">
            <h1 className="text-xl font-semibold">Page not found</h1>
            <p className="text-sm text-muted-foreground">
                It may have been moved or deleted.
            </p>
            <Link
                href="/"
                className="text-sm font-medium underline underline-offset-4"
            >
                Go to the home page
            </Link>
        </main>
    );
}
