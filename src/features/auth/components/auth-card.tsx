import Link from "next/link";
import type { ReactNode } from "react";

import { appConfig } from "@/config/app";

export function AuthCard({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
            <div className="w-full max-w-md space-y-8 rounded-xl border bg-card p-6 shadow-sm sm:p-8">
                <div className="space-y-2 text-center">
                    <Link
                        href="/"
                        className="text-sm font-semibold tracking-tight"
                    >
                        {appConfig.name}
                    </Link>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {title}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>
                {children}
            </div>
        </main>
    );
}
