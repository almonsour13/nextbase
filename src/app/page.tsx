import { connection } from "next/server";
import Link from "next/link";

import { auth } from "@/auth";

// This page reads the request-specific session and must not be prerendered.
export const instant = false;

export default async function Home() {
    // Auth.js uses random values, so wait for a real request first.
    await connection();
    const session = await auth();

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-6 py-16">
            <div className="w-full max-w-3xl space-y-10 rounded-2xl border bg-card p-8 shadow-sm sm:p-12">
                <header className="flex items-center justify-between gap-4">
                    <span className="text-sm font-semibold tracking-tight">
                        Nextbase
                    </span>
                    <span className="rounded-full border px-3 py-1 text-xs text-muted-foreground">
                        Application foundation
                    </span>
                </header>

                <section className="space-y-5">
                    <p className="text-sm font-medium text-muted-foreground">
                        Reusable full-stack starter
                    </p>
                    <h1 className="max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
                        A solid starting point for your next application.
                    </h1>
                    <p className="max-w-2xl text-base leading-7 text-muted-foreground">
                        Nextbase brings together a modular Next.js architecture,
                        PostgreSQL, Prisma, and built-in authentication so new
                        projects can start with the essentials already in place.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                        {session?.user ? (
                            <Link
                                href="/dashboard"
                                className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                            >
                                Open dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/register"
                                    className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                                >
                                    Create account
                                </Link>
                                <Link
                                    href="/login"
                                    className="inline-flex h-10 items-center rounded-md border px-4 text-sm font-medium transition hover:bg-muted"
                                >
                                    Sign in
                                </Link>
                            </>
                        )}
                    </div>
                </section>

                <section className="grid gap-4 border-t pt-6 sm:grid-cols-3">
                    {[
                        ["Authentication", "Auth.js and Prisma"],
                        ["Database", "PostgreSQL and Prisma 7"],
                        ["Architecture", "Modular and extensible"],
                    ].map(([title, description]) => (
                        <div key={title} className="space-y-1">
                            <h2 className="text-sm font-medium">{title}</h2>
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>
                    ))}
                </section>
            </div>
        </main>
    );
}
