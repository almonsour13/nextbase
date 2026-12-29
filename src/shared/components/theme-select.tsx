"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
};
const read = () => {
    try {
        return localStorage.getItem("theme") ?? "system";
    } catch {
        return "system";
    }
};

function apply(theme: string) {
    try {
        localStorage.setItem("theme", theme);
    } catch {}
    const dark =
        theme === "dark" ||
        (theme === "system" &&
            matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    listeners.forEach((listener) => listener());
}

export function ThemeSelect({ className = "" }: { className?: string }) {
    const theme = useSyncExternalStore(subscribe, read, () => "system");
    return (
        <select
            aria-label="Theme"
            value={theme}
            onChange={(event) => apply(event.target.value)}
            className={`h-10 rounded-lg border bg-background px-2 text-sm ${className}`}
        >
            <option value="system">System theme</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
        </select>
    );
}
