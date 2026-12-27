type LogContext = Record<string, unknown>;
type LogLevel = "debug" | "info" | "warn" | "error";

function write(level: LogLevel, message: string, context?: LogContext) {
    if (level === "debug" && process.env.NODE_ENV === "production") return;

    console[level](
        JSON.stringify({
            timestamp: new Date().toISOString(),
            level,
            message,
            ...(context ? { context } : {}),
        }),
    );
}

/**
 * Diagnostic fields for an unexpected error. Messages and stacks can contain
 * submitted data, so they are only logged in development.
 */
export function describeError(error: unknown): LogContext {
    if (!(error instanceof Error)) return { errorName: "UnknownError" };

    return {
        errorName: error.name,
        ...("code" in error ? { errorCode: String(error.code) } : {}),
        ...(process.env.NODE_ENV === "development"
            ? { errorMessage: error.message, stack: error.stack }
            : {}),
    };
}

/**
 * Minimal structured logger. Never pass passwords, tokens, cookies,
 * authorization headers, or other secrets in context.
 */
export const logger = {
    debug: (message: string, context?: LogContext) =>
        write("debug", message, context),
    info: (message: string, context?: LogContext) =>
        write("info", message, context),
    warn: (message: string, context?: LogContext) =>
        write("warn", message, context),
    error: (message: string, context?: LogContext) =>
        write("error", message, context),
};
