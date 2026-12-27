import "server-only";

/**
 * Fixed-window limiter held in process memory. It protects a single server
 * instance only: use a shared store (for example Redis) or limit at the edge
 * when running several instances or serverless functions.
 */
const windows = new Map<string, { count: number; resetAt: number }>();
const MAX_KEYS = 10_000;

export function consumeRateLimit(
    key: string,
    limit: number,
    windowMs: number,
): boolean {
    const now = Date.now();
    const current = windows.get(key);

    if (!current || current.resetAt <= now) {
        if (windows.size >= MAX_KEYS) {
            for (const [storedKey, value] of windows) {
                if (value.resetAt <= now) windows.delete(storedKey);
            }
            // Still full: drop the oldest entry so memory stays bounded.
            if (windows.size >= MAX_KEYS)
                windows.delete(windows.keys().next().value!);
        }
        windows.set(key, { count: 1, resetAt: now + windowMs });
        return true;
    }

    current.count += 1;
    return current.count <= limit;
}

export function resetRateLimit(key: string) {
    windows.delete(key);
}

/** Only trustworthy behind a proxy that overwrites X-Forwarded-For. */
export function clientIp(headers: Headers): string {
    return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
