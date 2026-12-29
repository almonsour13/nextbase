import { connection } from "next/server";
import Link from "next/link";

import { appConfig } from "@/config/app";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";

import { auth } from "@/server/infrastructure/auth/auth";

const features = [
    ["Accounts", "Add people, and deactivate or suspend access when needed."],
    ["Roles and permissions", "Group permissions into roles and assign them."],
    ["Secure sign-in", "Password or Google sign-in, with reset links."],
];

export async function HomePage() {
    // Auth.js uses random values, so wait for a real request first.
    await connection();
    const session = await auth();

    const signedIn = Boolean(session?.user);
    const primary = signedIn
        ? { href: "/dashboard", label: "Open dashboard" }
        : { href: "/register", label: "Create account" };

    return (
        <div className="min-h-screen bg-background">
            <header className="flex h-16 items-center justify-between border-b px-4 lg:px-8">
                <span className="font-semibold">{appConfig.name}</span>
                {signedIn ? null : (
                    <Link
                        href="/login"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Sign in
                    </Link>
                )}
            </header>
            <main className="mx-auto max-w-[960px] space-y-16 px-4 py-16 sm:py-24 lg:px-8">
                <section className="flex flex-col items-center space-y-6 text-center">
                    <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                        Manage your people and their access in one place.
                    </h1>
                    <p className="max-w-xl text-muted-foreground">
                        Accounts, roles and permissions, ready for your
                        application.
                    </p>
                    <Link
                        href={primary.href}
                        className={buttonVariants({ size: "lg" })}
                    >
                        {primary.label}
                    </Link>
                </section>
                <section className="grid gap-4 sm:grid-cols-3">
                    {features.map(([title, description]) => (
                        <Card key={title}>
                            <h2 className="font-semibold">{title}</h2>
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        </Card>
                    ))}
                </section>
            </main>
        </div>
    );
}
