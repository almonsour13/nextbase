import { SearchX } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/shared/components/ui/button";

export default function NotFound() {
    return (
        <main className="mx-auto max-w-md space-y-4 px-4 py-16 text-center">
            <SearchX
                className="mx-auto size-10 text-muted-foreground"
                aria-hidden
            />
            <h1 className="text-2xl font-semibold">Page not found</h1>
            <p className="text-sm text-muted-foreground">
                It may have been moved or deleted.
            </p>
            <Link href="/" className={buttonVariants()}>
                Go to the home page
            </Link>
        </main>
    );
}
